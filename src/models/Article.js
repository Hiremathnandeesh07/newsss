import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Article = sequelize ? sequelize.define('Article', {
    source_name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
    },
    url: {
        type: DataTypes.STRING,
        unique: true,
    },
    published_at: {
        type: DataTypes.DATE,
    },
    embedding: {
        type: DataTypes.JSONB, // Or DataTypes.ARRAY(DataTypes.FLOAT) if using pgvector
    },
    sentiment_score: {
        type: DataTypes.FLOAT,
    },
    sentiment_label: {
        type: DataTypes.STRING,
    },
    credibility_score: {
        type: DataTypes.INTEGER,
    },
}) : null;

export default Article;
