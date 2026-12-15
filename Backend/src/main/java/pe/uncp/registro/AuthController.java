package pe.uncp.registro;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AuthController {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder claves;
    private final JwtEncoder tokens;
    private final String claveAlternativa;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder claves, JwtEncoder tokens) {
        this.usuarios = usuarios;
        this.claves = claves;
        this.tokens = tokens;
        this.claveAlternativa = claves.encode(UUID.randomUUID().toString());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> registrar(@Valid @RequestBody Credenciales datos) {
        String usuario = normalizar(datos.usuario());
        usuarios.save(new Usuario(usuario, claves.encode(claveValida(datos.clave()))));
        return Map.of("usuario", usuario);
    }

    @PostMapping("/login")
    public Map<String, String> iniciarSesion(@Valid @RequestBody Credenciales datos) {
        String nombre = normalizar(datos.usuario());
        var usuario = usuarios.findByUsuario(nombre);
        String hash = usuario.map(Usuario::claveCifrada).orElse(claveAlternativa);
        if (!claves.matches(claveValida(datos.clave()), hash) || usuario.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario o contraseña incorrectos.");
        }

        Instant ahora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer(Seguridad.EMISOR).subject(nombre)
            .issuedAt(ahora).expiresAt(ahora.plus(1, ChronoUnit.HOURS)).build();
        String token = tokens.encode(JwtEncoderParameters.from(
            JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return Map.of("token", token);
    }

    private String normalizar(String usuario) {
        return usuario.strip().toLowerCase(Locale.ROOT);
    }

    private String claveValida(String clave) {
        if (clave.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña supera el límite de 72 bytes.");
        }
        return clave;
    }

    public record Credenciales(
        @NotBlank(message = "Ingresa el usuario.")
        @Pattern(regexp = "[a-zA-Z0-9._@+-]{3,120}", message = "Usa entre 3 y 120 caracteres permitidos en el usuario.") String usuario,
        @NotBlank(message = "Ingresa la contraseña.")
        @Size(min = 8, max = 72, message = "La contraseña debe tener entre {min} y {max} caracteres.") String clave
    ) {}
}
