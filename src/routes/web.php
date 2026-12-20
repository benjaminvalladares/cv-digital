<?php

use Illuminate\Support\Facades\Route;

// La página principal es el front-end estático (HTML/CSS/JS puro) en public/
Route::get('/', fn () => response()->file(public_path('index.html')));
