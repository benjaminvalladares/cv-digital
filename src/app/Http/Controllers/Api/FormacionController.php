<?php

namespace App\Http\Controllers\Api;

use App\Models\Formacion;

class FormacionController extends RecursoController
{
    protected string $modelo = Formacion::class;

    protected string $relacion = 'formaciones';

    protected function reglas(): array
    {
        return [
            'titulo' => 'required|string|max:150',
            'institucion' => 'required|string|max:150',
            'anio_inicio' => 'nullable|integer|min:1950|max:2100',
            'anio_fin' => 'nullable|integer|min:1950|max:2100',
            'descripcion' => 'nullable|string|max:2000',
        ];
    }
}
