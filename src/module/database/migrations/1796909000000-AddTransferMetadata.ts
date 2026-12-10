import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTransferMetadata1796909000000 implements MigrationInterface {
    name = 'AddTransferMetadata1796909000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \"transaction\" ADD COLUMN IF NOT EXISTS \"recipient_id\" character varying`);
        await queryRunner.query(`ALTER TABLE \"transaction\" ADD COLUMN IF NOT EXISTS \"source_transaction_id\" character varying`);
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS \"UQ_transaction_source_transaction_id\" ON \"transaction\" (\"source_transaction_id\")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS \"UQ_transaction_source_transaction_id\"`);
        await queryRunner.query(`ALTER TABLE \"transaction\" DROP COLUMN IF EXISTS \"source_transaction_id\"`);
        await queryRunner.query(`ALTER TABLE \"transaction\" DROP COLUMN IF EXISTS \"recipient_id\"`);
    }
}