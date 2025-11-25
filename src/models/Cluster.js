import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Cluster = sequelize ? sequelize.define('Cluster', {
    topic: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    generalSummary: {
        type: DataTypes.TEXT,
    },
    sentiment: {
        type: DataTypes.STRING,
    },
    date: {
        type: DataTypes.DATE,
    },
    image: {
        type: DataTypes.STRING,
    },
    embedding: {
        type: DataTypes.JSONB,
    },
}) : null;

export default Cluster;
