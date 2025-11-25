import sequelize from '../config/database.js';
import Article from './Article.js';
import Cluster from './Cluster.js';
import ClusterItem from './ClusterItem.js';

const initModels = async () => {
    if (!sequelize) return;

    // Associations
    Cluster.belongsToMany(Article, { through: ClusterItem });
    Article.belongsToMany(Cluster, { through: ClusterItem });

    // Sync database (use force: false to preserve data, alter: true for dev)
    await sequelize.sync({ alter: true });
    console.log('Database synced.');
};

export { Article, Cluster, ClusterItem, initModels };
