package pe.uncp.registro;

import jakarta.persistence.*;

@Entity
@Table(name = "usuarios")
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String usuario;

    @Column(nullable = false, length = 100)
    private String claveCifrada;

    protected Usuario() {}

    Usuario(String usuario, String claveCifrada) {
        this.usuario = usuario;
        this.claveCifrada = claveCifrada;
    }

    String claveCifrada() { return claveCifrada; }
}
