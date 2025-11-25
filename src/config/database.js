import { Sequelize } from 'sequelize';

const databaseUrl = process.env.DATABASE_URL;

let sequelize;

if (databaseUrl) {
    sequelize = new Sequelize(databaseUrl, {
        dialect: 'postgres',
        logging: false,
    });
} else {
    console.warn('DATABASE_URL not set. Persistence will be disabled.');
}

export default sequelize;
