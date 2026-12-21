\# ShopCartWeb – E-Commerce Backend API



A RESTful backend application for \*\*ShopCartWeb\*\*, an e-commerce platform, built using Node.js, Express.js and MongoDB. It provides product management, user authentication, role-based authorization, order processing, inventory management and secure API endpoints.



\---



\## Table of Contents



1\. \[Project Overview](#1-project-overview)

2\. \[Key Features](#2-key-features)

3\. \[Technology Stack](#3-technology-stack)

4\. \[Project Architecture](#4-project-architecture)

5\. \[Project Folder Structure](#5-project-folder-structure)

6\. \[Installation and Setup](#6-installation-and-setup)

7\. \[Environment Configuration](#7-environment-configuration)

8\. \[Running the Application](#8-running-the-application)

9\. \[API Documentation](#9-api-documentation)

10\. \[Authentication and Authorization](#10-authentication-and-authorization)

11\. \[Order and Inventory Management](#11-order-and-inventory-management)

12\. \[Validation and Error Handling](#12-validation-and-error-handling)

13\. \[Testing](#13-testing)

14\. \[Security Considerations](#14-security-considerations)

15\. \[Future Enhancements](#15-future-enhancements)



\---



\## 1. Project Overview



ShopCartWeb Backend is the server-side component of the ShopCartWeb e-commerce application.



It provides REST APIs that allow the frontend application and API clients to communicate with the database and perform essential e-commerce operations.



The backend follows a modular architecture, separating routes, controllers, database models, middleware and application configuration.



The application supports two main user roles:



\- \*\*Customer:\*\* Can register, log in, view products, manage their own orders and cancel eligible orders.

\- \*\*Administrator:\*\* Has additional privileges to manage products, view all orders and update order statuses.



The application uses MongoDB for data persistence and JSON Web Tokens (JWT) for authentication.



\## 2. Key Features



\### Product Management

\- Retrieve all available products.

\- Retrieve individual products by ID.

\- Create new products.

\- Update existing product information.

\- Delete products.

\- Validate product details, prices and stock quantities.

\- Restrict product modifications to administrators.



\### User Authentication

\- User registration.

\- Secure password hashing using bcryptjs.

\- User login with email and password.

\- JWT

