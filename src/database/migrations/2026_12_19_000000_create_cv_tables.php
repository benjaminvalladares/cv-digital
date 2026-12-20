<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // users -(1:1)- perfiles : cada usuario tiene un único perfil
        Schema::create('perfiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('nombre_completo');
            $table->string('titulo')->nullable();
            $table->text('descripcion')->nullable();
            $table->string('foto')->nullable();
            $table->timestamps();
        });

        // perfiles -(1:N)- formaciones, cursos, habilidades, experiencias, proyectos
        Schema::create('formaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('titulo');
            $table->string('institucion');
            $table->unsignedSmallInteger('anio_inicio')->nullable();
            $table->unsignedSmallInteger('anio_fin')->nullable();
            $table->text('descripcion')->nullable();
            $table->timestamps();
        });

        Schema::create('cursos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('nombre');
            $table->string('institucion')->nullable();
            $table->unsignedSmallInteger('anio')->nullable();
            $table->timestamps();
        });

        Schema::create('habilidades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('nombre');
            $table->string('nivel')->nullable();
            $table->timestamps();
        });

        Schema::create('experiencias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('cargo');
            $table->string('empresa');
            $table->date('fecha_inicio');
            $table->date('fecha_fin')->nullable();
            $table->text('descripcion')->nullable();
            $table->timestamps();
        });

        Schema::create('proyectos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('titulo');
            $table->text('descripcion')->nullable();
            $table->string('url')->nullable();
            $table->string('tecnologias')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proyectos');
        Schema::dropIfExists('experiencias');
        Schema::dropIfExists('habilidades');
        Schema::dropIfExists('cursos');
        Schema::dropIfExists('formaciones');
        Schema::dropIfExists('perfiles');
    }
};
