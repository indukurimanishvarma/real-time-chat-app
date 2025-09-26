CREATE DATABASE IF NOT EXISTS chatdb;
USE chatdb;


CREATE TABLE IF NOT EXISTS messages (
id INT AUTO_INCREMENT PRIMARY KEY,
sender_name VARCHAR(100) DEFAULT 'Anonymous',
content TEXT NOT NULL,
is_anonymous TINYINT(1) DEFAULT 1,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- sample rows
INSERT INTO messages (sender_name, content, is_anonymous, created_at) VALUES
('Abhay Shukla', 'We have Surprise For you!!', 0, '2025-09-24 11:35:00'),
('Anonymous', 'hahahahah!!', 1, '2025-09-24 11:38:00'),
('Anonymous', 'I\'m Excited For this Event! Ho-Ho', 1, '2025-09-24 11:56:00'),
('You', 'Hi Guysss 👋', 0, '2025-09-24 12:31:00'),
('Anonymous', 'Hello!', 1, '2025-09-24 12:35:00'),
('Anonymous', 'Yessss!!!!!!!', 1, '2025-09-24 12:42:00');