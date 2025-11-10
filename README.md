# Echoes of Elmwood

Echoes of Elmwood is an accessible, speech-based adventure game designed for individuals with motor and visual impairments. This inclusive game delivers an engaging narrative-driven experience, incorporating Web Content Accessibility Guidelines (WCAG) to ensure a welcoming environment for a diverse audience.
## Features

- **User Registration and Authentication**: Users can register with a username, email, and password, and log in to access game features.
- **Interactive Storytelling**: A rich, narrative-driven gameplay experience, navigated via voice commands.
- **Accessibility Focus**: Designed with accessibility features to accommodate visual and motor impairments, including voice controls and text-to-speech.
- **splash screen**: that displays the game title and branding, automatically dissapearing after 3 seconds, transitioning into the login page    
- **User Dashboard**: is a hub for accessing all game features, with accessibility features such as zoom controls adjusting the interface size for better visibility and ability to enable and disable voice response controls
- **Episode selection**: which is a gameplay experience through episodes where the user can play the game by clicking on the answers or use voice commands
- **settings page**: A comprehensive settings page to personalise the user experience being able to adjust the volume and effects
- **Instructions page**: A detailed how to play guide that explains the game mechanics and accessibility options which is designed to help new players quickly understand and navigate through the game
- **data chart**: A detailed data chart displaying the users stats that they can view to see there overall progression
- **Account image change**: Users can change there profile picture to whatever they like to there linked account allowing them to have a unique profile picture
- **Scoreboard**: A scoreboard showcasing the scores of all players as you can compare scores between the players
- **Admin Dashboard**: A dedicated interface for administrators to monitor and manage the game, view and manage all registered users, including engagement data and scores and other content
## Getting Started

### Prerequisites   

To get started, you need to have **Node.js** and **npm** installed on your machine. You will also need **MongoDB** for storing user data.

### Clone the Repository

Clone the repository to your local machine:

```bash
git clone https://gitlab.com/<group_name>/echoes-of-elmwood.git

Frontend Setup
Navigate to the Frontend Directory:

bash
cd echoes-of-elmwood/frontend  

Install the necessary Node.js packages:

bash
npm install
npm start

Backend Setup
Navigate to the Backend Directory:

bash
cd echoes-of-elmwood/backend
Install Dependencies:

Install the necessary Node.js packages:

bash
npm install
npm start

Set Up Environment Variables:

Create an .env file in the backend directory and add the following variables:

env
MONGO_URI=<Your MongoDB Connection String>
JWT_SECRET=<Your Secret Key for JWT>
PORT=5000
Run the Server:

To start the frontend server, run:

bash
node server.js
The server will start at http://localhost:3000

To start the backend server, run:

bash
node server.js
The server will start at http://localhost:5000.

To run the tests
bash
Npm test 

**Directory Structure**
The current project structure is as follows:
bash
echoes-of-elmwood/
  ├── backend/
  │   ├── models/          # Mongoose models (e.g., User.js, GameData.js)
  │   ├── routes/          # Express routes (e.g., user.js, game.js)
  │   ├── server.js        # Main server file
  │   ├── .env             # Environment variables file
  │   └── package.json     # Backend dependencies
  └── frontend/            # Frontend files (React-based UI)

**Important Assumptions**
User Authentication: All interactions with the game require users to be authenticated using JWT. It is assumed that players will only proceed with game interaction after successfully logging in.
Speech Features: It is assumed that users will have access to a microphone-enabled device in order to provide voice commands during gameplay.

**Technologies Used**
The following technologies were used in the development of Echoes of Elmwood:
Express.js: Used as the backend framework to create RESTful APIs and handle game interactions.
MongoDB with Mongoose: A NoSQL database used to store user information and game data, chosen for its flexibility in schema design.
Socket.io: Provides real-time functionality for the game, allowing users to experience immediate feedback based on their actions.
bcrypt.js: Used for hashing user passwords to ensure that sensitive data is stored securely.
JWT (jsonwebtoken): Facilitates user authentication and session management, providing tokens to ensure secure access to game features.

**Versioning**
The project is versioned using Git tags. The current version is:
v0.2.0: Initial implementation of the user registration and authentication system along with project template replacement.
To view a specific version, clone the repository and checkout the corresponding tag:
bash
git checkout tags/v0.2.0

**Contribution Guidelines**
Contributions to Echoes of Elmwood are welcome. Please follow these guidelines:
Branch Naming: Use descriptive names such as feature/user-registration or fix/auth-bug.
Commit Messages: Write detailed commit messages that describe what changes have been made and why.
Pull Requests: Submit a pull request with a detailed description of your changes, referencing any issues addressed.

*System Requirements*
Operating System: Windows, macOS, or Linux
Browser: Chrome, Firefox, or Edge (latest versions recommended)
Node.js: v16.0.0 or higher
MongoDB: v4.4 or higher

*To Be Added*
Testing:
Unit Tests and Manual Testing will be added in later phases to ensure stability and reliability.

Additional Resources:
- **GitLab Wiki + C4 Diagram**: copy this link
https://git.cardiff.ac.uk/c21077294/echoes-of-elmwood-commercial/-/wikis/%23-Echoes-of-Elmwood-Developer-Wiki
The GitLab Wiki contains in-depth documentation, including architecture diagrams, development guidelines, and other resources.

- **License**: Detailed licensing information can be found in the [Developer Wiki](./-/wikis/home).


This project is licensed under the MIT License - see the LICENSE file for details.

