-- ============================================================================
-- 07_ajustes_plataforma_api.sql
-- A API de plataformas (PlataformaRepository) usa as colunas ds_categoria,
-- ds_plataforma e st_ativo de tb_plataforma, que o script 02 removeu.
-- Este script as recria (só se ainda não existirem), para o banco criado pelos
-- scripts 01, 02 e 03 funcionar com a API. Pode ser executado mais de uma vez.
--
-- Ordem de execução: 01 -> 02 -> 03 -> 07 -> 08.
-- ============================================================================

USE retrogames;

DROP PROCEDURE IF EXISTS sp_tmp_adicionar_coluna;

DELIMITER $$
CREATE PROCEDURE sp_tmp_adicionar_coluna(
    IN p_tabela VARCHAR(64),
    IN p_coluna VARCHAR(64),
    IN p_definicao VARCHAR(200))
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = p_tabela
          AND COLUMN_NAME = p_coluna) THEN
        SET @sql = CONCAT('ALTER TABLE ', p_tabela, ' ADD COLUMN ', p_coluna, ' ', p_definicao);
        PREPARE comando FROM @sql;
        EXECUTE comando;
        DEALLOCATE PREPARE comando;
    END IF;
END$$
DELIMITER ;

CALL sp_tmp_adicionar_coluna('tb_plataforma', 'ds_categoria', 'VARCHAR(50) NULL');
CALL sp_tmp_adicionar_coluna('tb_plataforma', 'ds_plataforma', "VARCHAR(255) NOT NULL DEFAULT ''");
CALL sp_tmp_adicionar_coluna('tb_plataforma', 'st_ativo', 'BOOLEAN NOT NULL DEFAULT TRUE');

DROP PROCEDURE sp_tmp_adicionar_coluna;

-- Categorias das plataformas de exemplo (valores aceitos pelo validador da API)
UPDATE tb_plataforma SET ds_categoria = 'Console de mesa'
WHERE ds_categoria IS NULL
  AND no_plataforma IN ('Nintendo Entertainment System', 'Super Nintendo', 'Mega Drive',
                        'PlayStation', 'Nintendo 64', 'Master System', 'Atari 2600');

UPDATE tb_plataforma SET ds_categoria = 'Console portátil'
WHERE ds_categoria IS NULL AND no_plataforma = 'Game Boy';

SELECT co_seq_plataforma, no_plataforma, ds_categoria, st_ativo FROM tb_plataforma;
