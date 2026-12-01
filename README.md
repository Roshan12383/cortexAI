# CortexAI - Multi-Agent AI Platform
CortexAI is a full-stack AI platform designed to deliver intelligent assistance through multi-agent workflows and a microservices-based architecture. It combines AI-powered conversations, coding assistance, document generation, image analysis, and subscription management in a unified workspace.

## ⭐ Project Highlights
- Modular and scalable microservices architecture.
- AI-powered multi-agent workflow orchestration.
- Centralized API Gateway for service communication.
- Redis integration for Chat and Agent services.
- Credit-based subscription and payment management.
- Docker-based backend containerization.

## 🏗️ System Architecture
<img width="1930" height="1512" alt="mermaid-diagram (2)" src="https://github.com/user-attachments/assets/bda6952e-f4ae-49db-bee9-128f483b11ad" />

## 🔄 Application Workflow

1.User interacts with the React frontend.

2.Frontend sends requests to the API Gateway.

3.API Gateway routes requests to the appropriate microservice.

4.The selected service processes the request.

5.AI-related tasks are handled through the Agent Service and LangGraph workflows.

6.Services interact with MongoDB, Redis, and external APIs as required.

7.The processed response is returned to the frontend.

# Dashboard
![CortexAI Dashboard](./screenshots/cortexAIFront.png)

## 🛠️ Tech Stack
- **Frontend & Backend:** MERN Stack
- **Architecture:** Microservices
- **Database:** MongoDB
- **Caching:** Redis
- **AI Agent Framework:** LangGraph
- **Containerization:** Docker
  
## 👤 Author
Roshan Kumar

Email - roshankumawat1827@gmail.com
