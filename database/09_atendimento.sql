CREATE TABLE IF NOT EXISTS tb_atendimento (
    co_seq_atendimento INT NOT NULL AUTO_INCREMENT,
    co_usuario INT NOT NULL,
    ds_assunto VARCHAR(150) NOT NULL,
    ds_situacao ENUM('Aberto', 'Encerrado') NOT NULL DEFAULT 'Aberto',
    dt_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dt_atualizacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (co_seq_atendimento),
    INDEX ix_atendimento_usuario (co_usuario),
    INDEX ix_atendimento_situacao_atualizacao (ds_situacao, dt_atualizacao),
    CONSTRAINT fk_atendimento_usuario
        FOREIGN KEY (co_usuario)
        REFERENCES tb_usuario (co_seq_usuario)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS tb_mensagem_atendimento (
    co_seq_mensagem INT NOT NULL AUTO_INCREMENT,
    co_atendimento INT NOT NULL,
    co_usuario_remetente INT NOT NULL,
    ds_tipo_remetente ENUM('Cliente', 'Administrador') NOT NULL,
    ds_mensagem TEXT NOT NULL,
    dt_envio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (co_seq_mensagem),
    INDEX ix_mensagem_atendimento_data (co_atendimento, dt_envio),
    INDEX ix_mensagem_remetente (co_usuario_remetente),
    CONSTRAINT fk_mensagem_atendimento
        FOREIGN KEY (co_atendimento)
        REFERENCES tb_atendimento (co_seq_atendimento)
        ON DELETE CASCADE,
    CONSTRAINT fk_mensagem_usuario
        FOREIGN KEY (co_usuario_remetente)
        REFERENCES tb_usuario (co_seq_usuario)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;