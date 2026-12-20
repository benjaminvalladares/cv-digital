<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\TokenExpiredException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\TokenInvalidException;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

/**
 * Valida el JWT de la cabecera "Authorization: Bearer <token>".
 * Rechaza tokens ausentes, inválidos, expirados o invalidados (logout).
 */
class JwtAuthenticate
{
    public function handle(Request $request, Closure $next)
    {
        try {
            $usuario = JWTAuth::parseToken()->authenticate();
            if (! $usuario) {
                return response()->json(['message' => 'Usuario no encontrado'], 401);
            }
        } catch (TokenExpiredException $e) {
            return response()->json(['message' => 'Token expirado'], 401);
        } catch (TokenInvalidException $e) {
            // Incluye tokens en lista negra (después de hacer logout)
            return response()->json(['message' => 'Token inválido o cerrado'], 401);
        } catch (JWTException $e) {
            return response()->json(['message' => 'Token no proporcionado'], 401);
        }

        return $next($request);
    }
}
