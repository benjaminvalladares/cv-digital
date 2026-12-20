<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Perfil extends Model
{
    protected $table = 'perfiles';

    protected $fillable = ['user_id', 'nombre_completo', 'titulo', 'descripcion', 'foto'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function formaciones(): HasMany
    {
        return $this->hasMany(Formacion::class);
    }

    public function cursos(): HasMany
    {
        return $this->hasMany(Curso::class);
    }

    public function habilidades(): HasMany
    {
        return $this->hasMany(Habilidad::class);
    }

    public function experiencias(): HasMany
    {
        return $this->hasMany(Experiencia::class)->orderByDesc('fecha_inicio');
    }

    public function proyectos(): HasMany
    {
        return $this->hasMany(Proyecto::class);
    }
}
