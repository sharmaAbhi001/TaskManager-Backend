# Project Management System

A comprehensive project management system built with Node.js, Express, and MongoDB. This application allows users to manage projects, tasks, and team members efficiently.

## Features
- User authentication and authorization
- Project creation and management
- Task assignment and tracking
- Role-based access control
- Input validation using express-validator
- RESTful API design
- Error handling and logging
- Modular code structure for scalability
- Integration with MongoDB using Mongoose




## Technologies Used
- Node.js
- Express.js
- MongoDB
- Mongoose
- express-validator
- JSON Web Tokens (JWT)
- bcryptjs
- dotenv
- nodemon
- prettier
- ESLint
- Postman (for API testing)


## Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```bash
   cd project-management-system
   ```
3. Install dependencies:
   ```bash
    npm install
    ```
4. Create a `.env` file in the root directory and add the following environment variables:

    ```env
    PORT=5000
    MONGODB_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    MAIL_SERVICE=your_email_service
    MAIL_USERNAME=your_email_username
    MAIL_PASSWORD=your_email_password

    ``` 
5. Start the server:
   ```bash
    npm start
    ```
6. The server will be running at `http://localhost:5000`.


## Contributing
this project is under development. Contributions are welcome! Please fork the repository and create a pull request with your changes.