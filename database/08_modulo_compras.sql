-- ============================================================================
-- 08_modulo_compras.sql
-- Desafio: Módulo de Compras. Cria as tabelas de pedido (convenção de nomes da
-- especificação 4.1; sem trigger, function ou ação referencial: nada de
-- ON DELETE/ON UPDATE) e os dados fixos de situação do pedido.
--
-- O perfil Cliente (co_perfil = 2) já existe em tb_perfil (script 03).
-- Ordem de execução: 01 -> 02 -> 03 -> 07 -> 08.
-- ============================================================================

USE retrogames;

-- 1. Situações do pedido (dados fixos: as chaves são usadas no código)
CREATE TABLE tb_situacao_pedido (
    co_situacao_pedido INT NOT NULL,
    ds_situacao_pedido VARCHAR(50) NOT NULL,
    PRIMARY KEY (co_situacao_pedido),
    UNIQUE (ds_situacao_pedido)
) ENGINE=InnoDB;

INSERT INTO tb_situacao_pedido (co_situacao_pedido, ds_situacao_pedido) VALUES
    (1, 'Pendente'),
    (2, 'Pago'),
    (3, 'Enviado'),
    (4, 'Cancelado');

-- 2. Pedidos (dt_pedido sempre em UTC, gravada pela aplicação)
CREATE TABLE tb_pedido (
    co_seq_pedido INT NOT NULL AUTO_INCREMENT,
    dt_pedido DATETIME NOT NULL,
    vl_total DECIMAL(10,2) NOT NULL,
    co_usuario INT NOT NULL,
    co_situacao_pedido INT NOT NULL,
    PRIMARY KEY (co_seq_pedido),

    CONSTRAINT fk_pedido_usuario
        FOREIGN KEY (co_usuario)
        REFERENCES tb_usuario(co_seq_usuario),

    CONSTRAINT fk_pedido_situacao
        FOREIGN KEY (co_situacao_pedido)
        REFERENCES tb_situacao_pedido(co_situacao_pedido)
) ENGINE=InnoDB;

CREATE INDEX ix_pedido_usuario ON tb_pedido (co_usuario, dt_pedido);

-- 3. Itens do pedido (vl_unitario guarda o preço no momento da compra)
CREATE TABLE tb_item_pedido (
    co_seq_item_pedido INT NOT NULL AUTO_INCREMENT,
    qt_item INT NOT NULL,
    vl_unitario DECIMAL(10,2) NOT NULL,
    co_pedido INT NOT NULL,
    co_jogo INT NOT NULL,
    PRIMARY KEY (co_seq_item_pedido),

    -- Um jogo aparece uma só vez em cada pedido
    CONSTRAINT uq_item_pedido_jogo UNIQUE (co_pedido, co_jogo),

    CONSTRAINT fk_item_pedido_pedido
        FOREIGN KEY (co_pedido)
        REFERENCES tb_pedido(co_seq_pedido),

    CONSTRAINT fk_item_pedido_jogo
        FOREIGN KEY (co_jogo)
        REFERENCES tb_jogo(co_seq_jogo)
) ENGINE=InnoDB;

-- Conferência
DESCRIBE tb_situacao_pedido;
DESCRIBE tb_pedido;
DESCRIBE tb_item_pedido;
SELECT * FROM tb_situacao_pedido;
