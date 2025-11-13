<?php

namespace App\Services;

use App\Models\Esgoo;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class EsgooService
{
    protected $client;

    public function __construct()
    {
        $this->client = new Client([
            'base_uri' => 'https://esgoo.net/',
            'timeout' => 5.0,
        ]);
    }

    public function getProvinces()
    {
        return Cache::remember('esgoo_provinces', 86400, function () {
            return $this->fetchData('1/0.htm');
        });
    }

    public function getProvinceById($id)
    {
        $provinces = $this->getProvinces();
        return collect($provinces)->firstWhere('id', $id);
    }

    public function getDistricts(string $provinceId)
    {
        return $this->fetchData("2/{$provinceId}.htm");
    }

    public function getDistrictById(string $provinceId, string $districtId): array
    {
        return Cache::remember("esgoo_district_{$provinceId}_{$districtId}", 3600, function () use ($provinceId, $districtId) {
            // Lấy toàn bộ quận/huyện thuộc tỉnh
            $districts = $this->getDistricts($provinceId);
            
            // Tìm quận/huyện theo ID
            $district = collect($districts)->firstWhere('id', $districtId);
            
            if (!$district) {
                throw new \Exception("Không tìm thấy Quận/Huyện với ID: {$districtId} thuộc tỉnh {$provinceId}");
            }
            
            return $district;
        });
    }

    public function getWards(string $districtId)
    {
        return $this->fetchData("3/{$districtId}.htm");
    }


    public function getWardById(string $districtId, string $wardId): array
    {
        return Cache::remember("esgoo_ward_{$districtId}_{$wardId}", 3600, function () use ($districtId, $wardId) {
            // Lấy toàn bộ phường/xã thuộc quận/huyện
            $wards = $this->getWards($districtId);
            
            // Tìm phường/xã theo ID
            $ward = collect($wards)->firstWhere('id', $wardId);
            
            if (!$ward) {
                throw new \Exception("Không tìm thấy Phường/Xã với ID: {$wardId} thuộc quận {$districtId}");
            }
            
            return $ward;
        });
    }

    private function fetchSingleLocation(int $type, string $id, string $expectedType): array
    {
        try {
            $response = $this->client->get("api-tinhthanh/{$type}/{$id}.htm");
            $data = json_decode($response->getBody(), true);

            if ($data['error'] !== 0) {
                throw new \Exception("API Error: {$data['message']}");
            }

            $location = $data['data'][0] ?? null;

            if (!$location || $location['type'] !== $expectedType) {
                throw new \Exception("Không tìm thấy {$expectedType} với ID: {$id}");
            }

            return [
                'id' => $location['id'],
                'name' => $location['full_name'],
                'type' => $location['type']
            ];

        } catch (\Exception $e) {
            Log::error("Esgoo Service Error: {$e->getMessage()}");
            throw $e;
        }
    }

    private function fetchData($endpoint)
    {
        $response = $this->client->get("api-tinhthanh/$endpoint");
        $data = json_decode($response->getBody(), true);
        
        if ($data['error'] !== 0) {
            throw new \Exception("Esgoo API Error: {$data['message']}");
        }
        
        return array_map(fn($item) => [
            'id' => $item['id'],
            'name' => $item['full_name']
        ], $data['data']);
    }
}