<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FavoriteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function store(Request $request, $type, $id)
{
    $user = Auth::user(); // Lấy thông tin user từ token
    if (!$user) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    // Xác định model dựa vào $type
    $model = $this->getModel($type, $id);
    if (!$model) {
        return response()->json(['message' => 'Invalid type or ID'], 400);
    }

    $existingFavorite = Favorite::where([
        'user_id' => $user->id,
        'favoriteable_id' => $model->id,
        'favoriteable_type' => get_class($model),
    ])->first();

    if ($existingFavorite) {
        Favorite::where([
            'user_id' => $user->id,
            'favoriteable_id' => $model->id,
            'favoriteable_type' => get_class($model),
        ])->delete();

        return response()->json([
            'success' => true,
            'unfavorited' => true,
            'total_favorites' => $model->favorites()->count(),
            'user_total_favorites' => Favorite::where('user_id', $user->id)->count(),
        ]);
    } else {
        Favorite::create([
            'user_id' => $user->id,
            'favoriteable_id' => $model->id,
            'favoriteable_type' => get_class($model), 
        ]);

        return response()->json([
            'success' => true,
            'favorited' => true,
            'total_favorites' => $model->favorites()->count(),
            'user_total_favorites' => Favorite::where('user_id', $user->id)->count(),
        ]);
    }
}



    // Hàm lấy model dựa vào type
    private function getModel($type, $id)
    {
        $models = [
            'post' => \App\Models\Post::class,
            'product' => \App\Models\Product::class,
        ];

        return isset($models[$type]) ? $models[$type]::find($id) : null;
    }

}
