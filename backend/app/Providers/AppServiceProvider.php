<?php

namespace App\Providers;

use App\Services\Retraite\ReglesRetraiteService;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(ReglesRetraiteService::class, function () {
            return new ReglesRetraiteService(config('retraite'));
        });
    }

    public function boot(): void
    {
        JsonResource::withoutWrapping();
    }
}