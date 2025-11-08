import { DataTypes } from 'sequelize';
import { sequelize } from '../setup/db.js';

export const User = sequelize.define('user', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('admin','manager','member'), defaultValue: 'member' }
});

export const Team = sequelize.define('team', {
  name: { type: DataTypes.STRING, allowNull: false }
});

export const TeamMember = sequelize.define('team_member', {
  team_role: { type: DataTypes.ENUM('owner','lead','member'), defaultValue: 'member' }
});

export const Project = sequelize.define('project', {
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM('planned','active','paused','completed'), defaultValue: 'active' },
  start_date: { type: DataTypes.DATEONLY },
  end_date: { type: DataTypes.DATEONLY }
});

export const ProjectMember = sequelize.define('project_member', {
  role: { type: DataTypes.ENUM('owner','contributor','viewer'), defaultValue: 'contributor' }
});

export const Task = sequelize.define('task', {
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  priority: { type: DataTypes.ENUM('low','medium','high','critical'), defaultValue: 'medium' },
  status: { type: DataTypes.ENUM('todo','in_progress','blocked','done'), defaultValue: 'todo' },
  category: { type: DataTypes.STRING },
  due_date: { type: DataTypes.DATEONLY },
  estimate_hours: { type: DataTypes.DECIMAL(5,2), defaultValue: 0 }
});

export const TaskDependency = sequelize.define('task_dependency', {});
export const TaskAssignee = sequelize.define('task_assignee', {});

export const Comment = sequelize.define('comment', {
  body: { type: DataTypes.TEXT, allowNull: false }
});

export const Attachment = sequelize.define('attachment', {
  filename: { type: DataTypes.STRING, allowNull: false },
  path: { type: DataTypes.STRING, allowNull: false },
  mime_type: { type: DataTypes.STRING, allowNull: false },
  size: { type: DataTypes.INTEGER, allowNull: false }
});

export const Activity = sequelize.define('activity', {
  entity_type: { type: DataTypes.STRING, allowNull: false },
  entity_id: { type: DataTypes.INTEGER, allowNull: false },
  action: { type: DataTypes.STRING, allowNull: false },
  metadata: { type: DataTypes.JSON }
});

export const Notification = sequelize.define('notification', {
  type: { type: DataTypes.STRING, allowNull: false },
  payload: { type: DataTypes.JSON, allowNull: false },
  is_read: { type: DataTypes.BOOLEAN, defaultValue: false }
});

// Associations
Team.belongsToMany(User, { through: TeamMember });
User.belongsToMany(Team, { through: TeamMember });

Project.belongsTo(Team);
Team.hasMany(Project);

Project.belongsTo(Project, { as: 'parent', foreignKey: { name: 'parentProjectId', allowNull: true } });

Project.belongsToMany(User, { through: ProjectMember });
User.belongsToMany(Project, { through: ProjectMember });

Task.belongsTo(Project);
Project.hasMany(Task);

Task.belongsToMany(Task, { as: 'dependencies', through: TaskDependency, foreignKey: 'taskId', otherKey: 'dependsOnId' });

Task.belongsToMany(User, { through: TaskAssignee });
User.belongsToMany(Task, { through: TaskAssignee });

Comment.belongsTo(Task);
Task.hasMany(Comment);
Comment.belongsTo(User);
Comment.belongsTo(Comment, { as: 'parent', foreignKey: { name: 'parentId', allowNull: true }});

Attachment.belongsTo(Task);
Attachment.belongsTo(Project);
Attachment.belongsTo(User);

Activity.belongsTo(User, { as: 'actor' });

Notification.belongsTo(User);
