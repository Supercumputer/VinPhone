<?php

use App\Models\Post;
use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you may register all of the event broadcasting channels that your
| application supports. The given channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('comments.{post_id}', function ($user, $post_id) {
    return Post::find($post_id) !== null;
});

Broadcast::channel('brands', function () {
    return true;
});

Broadcast::channel('tags', function () {
    return true;
});

Broadcast::channel('banners', function () {
    return true;
});

Broadcast::channel('orders', function () {
    return true;
});

Broadcast::channel('reviews', function () {
    return true;
});

Broadcast::channel('return_requests', function () {
    return true;
});


Broadcast::channel('categories', function () {
    return true;
});
Broadcast::channel('orders', function () {
    return true;
});

Broadcast::channel('posts', function () {
    return true;
});

Broadcast::channel('comments', function () {
    return true;
});
