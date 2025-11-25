import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ClusterItem = sequelize ? sequelize.define('ClusterItem', {
    // Junction table fields if needed
}) : null;

export default ClusterItem;
