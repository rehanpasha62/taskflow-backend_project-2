INSERT INTO users (name, email, password_hash, role) VALUES
('Admin', 'admin@taskflow.dev', '$2a$10$Q8D8xqN1Eil8cQWZp1VxqO0U5e3S7vC3fO1m1yXKkZ3jYz3bF7B3q', 'admin'), -- password: admin123
('Jane Manager', 'jane@taskflow.dev', '$2a$10$Q8D8xqN1Eil8cQWZp1VxqO0U5e3S7vC3fO1m1yXKkZ3jYz3bF7B3q', 'manager'),
('John Member', 'john@taskflow.dev', '$2a$10$Q8D8xqN1Eil8cQWZp1VxqO0U5e3S7vC3fO1m1yXKkZ3jYz3bF7B3q', 'member');

INSERT INTO teams (name) VALUES ('Core Team');
INSERT INTO team_members (team_id, user_id, team_role) VALUES (1,1,'owner'),(1,2,'lead'),(1,3,'member');

INSERT INTO projects (name, description, team_id, status) VALUES
('TaskFlow Core', 'API to manage projects and tasks', 1, 'active');

INSERT INTO project_members (project_id, user_id, role) VALUES (1,1,'owner'),(1,2,'contributor'),(1,3,'contributor');

INSERT INTO tasks (project_id, title, description, priority, status, estimate_hours) VALUES
(1,'Design schema','Plan DB schema','high','in_progress',8.0),
(1,'Build auth','Implement JWT auth','high','todo',6.0),
(1,'Task CRUD','Implement CRUD','medium','todo',5.0);

INSERT INTO task_assignees (task_id, user_id) VALUES (1,2),(2,3);
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (3,2);

INSERT INTO comments (task_id, user_id, body) VALUES (1,2,'We should add indexes'),(1,1,'Agreed');
