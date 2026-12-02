-- ============================================================================
-- 10_capa_sinopse_jogo.sql
-- Acrescenta a tb_jogo a sinopse (texto longo) e a capa (imagem enviada pelo
-- painel, guardada como data URL, ou o endereco http(s) de uma imagem).
-- So cria as colunas se ainda nao existirem; pode ser executado mais de uma vez
-- e NAO apaga nem altera nenhum dado existente.
--
-- Banco existente: execute somente este script (ex.: mysql -u root -p retrogames < 10_capa_sinopse_jogo.sql).
-- Banco novo: executar_banco.ps1 ja chama este script depois do 08.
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

CALL sp_tmp_adicionar_coluna('tb_jogo', 'ds_sinopse', 'TEXT NULL');
CALL sp_tmp_adicionar_coluna('tb_jogo', 'ds_capa', 'MEDIUMTEXT NULL');

DROP PROCEDURE sp_tmp_adicionar_coluna;

SELECT co_seq_jogo, no_jogo, ds_sinopse IS NOT NULL AS tem_sinopse, ds_capa IS NOT NULL AS tem_capa
FROM tb_jogo;
