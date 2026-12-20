<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Formacion extends Model
{
    protected $table = 'formaciones';

    protected $fillable = ['titulo', 'institucion', 'anio_inicio', 'anio_fin', 'descripcion'];

    public function perfil(): BelongsTo
    {
        return $this->belongsTo(Perfil::class);
    }
}
