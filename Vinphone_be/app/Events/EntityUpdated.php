<?php
namespace App\Events;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class EntityUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public string $model;
    public string $action;
    public $data;

    public function __construct(string $model, string $action, $data)
    {
        $this->model = strtolower($model);
        $this->action = strtolower($action);
        $this->data = $data;
    }

    public function broadcastOn(): Channel
    {
        return new Channel($this->model);
    }

    public function broadcastAs(): string
    {
        return "{$this->model}.{$this->action}";
    }

    public function broadcastWith(): array
    {
        // return is_array($this->data) ? $this->data : ['data' => $this->data];
        return is_array($this->data) ? $this->data : (array) $this->data;
    }
}
