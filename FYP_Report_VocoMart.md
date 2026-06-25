# VOCOMART: VOICE-ENABLED E-COMMERCE WEBSITE

## Final Year Project Report

---

**Emerson University Multan**
**Faculty of Computing and Emerging Technologies**

---

### Voice-Enabled E-Commerce Website

*A project submitted in partial fulfillment of the requirements for the degree of Bachelor of Science in Information Technology*

by

Muhammad Adnan (COSC221112154)
Muhammad Bilal Asif (COSC221112114)

Supervised by
Dr. Binish Raza

June, 2026

---

## CERTIFICATE

### Final Approval

Dated: ______________

It is certified that project report titled "Voice-Enabled E-Commerce Website" submitted by Muhammad Adnan and Muhammad Bilal Asif for the partial fulfillment of the requirement of "Bachelor's Degree in Information Technology" is approved.

**COMMITTEE**

| Role | Name | Signature |
|------|------|-----------|
| Supervisor | Dr. Binish Raza | _________________ |
| Project Coordinator | Dr. Binish Raza | _________________ |
| Head of Department | Dr. Sohail Raza Chohan | _________________ |

*Page: i*

---

## Declaration

We have read the project guidelines and we understand the meaning of academic dishonesty, in particular plagiarism and collusion. We hereby declare that the work we submitted for our final year project, entitled "Voice-Enabled E-Commerce Website (VocoMart)" is original work and has not been printed, published or submitted before as final year project, research work, publication or any other documentation.

**Group Members:**

Student 1 Name: Muhammad Adnan
Roll No: COSC221112154
Signature: _________________________

Student 2 Name: Muhammad Bilal Asif
Roll No: COSC221112114
Signature: _________________________

*Page: ii*

---

## Statement of Submission

This is to certify that Muhammad Adnan (COSC221112154) and Muhammad Bilal Asif (COSC221112114) have successfully submitted the final project named as: Voice-Enabled E-Commerce Website (VocoMart), at Faculty of Computing and Emerging Technologies, Emerson University Multan, Pakistan, to fulfill the partial requirement of the degree of BS in Information Technology.

Supervisor Name: Dr. Binish Raza
Signature: _________________________
Date: _________________________

*Page: iii*

---

## Turnitin Originality Report

Project Title: Voice-Enabled E-Commerce Website [BSIT] by Muhammad Adnan and Muhammad Bilal Asif

From: Dr. Binish Raza

[**INSERT**: Turnitin report screenshot here after submission]

*Page: iv*

---

## Dedication

We dedicate this project to our parents, whose sacrifices and prayers carried us through every difficult semester and every late-night coding session. Their belief in our abilities never wavered, even when our own confidence faltered. We also dedicate this work to the people of Pakistan who deserve easier access to online shopping regardless of the language they speak or the devices they own. It is our hope that projects like VocoMart can, in some small way, make the digital economy more welcoming for everyone.

*Page: v*

---

## Acknowledgement

We owe a great deal of gratitude to our supervisor, Dr. Binish Raza, whose guidance shaped this project from an ambitious idea into a working platform. Her feedback on both the technical architecture and the written documentation pushed us to produce better work than we thought ourselves capable of.

We are thankful to Dr. Sohail Raza Chohan, Head of Department, for the academic environment and resources that made this project possible. The faculty members who taught us Database Systems, Web Technologies, Software Engineering, and Artificial Intelligence provided the foundational knowledge without which this project could not have been conceived.

We also want to acknowledge our classmates who volunteered their time to test the voice recognition system. Their patience with the early, often inaccurate versions of the voice assistant and their honest feedback about what worked and what did not proved invaluable in refining the final product.

Finally, we thank the open-source developer community whose freely available libraries and frameworks form the backbone of VocoMart. The maintainers of React, Node.js, Express, MongoDB, and Node-NLP have built tools that empower students like us to tackle projects that would otherwise be far beyond our reach.

*Page: vi*

---

## Abstract

Online shopping has become a routine activity for millions of people, yet the experience remains heavily dependent on manual text input, complex navigation menus, and multi-step processes that assume a degree of digital fluency not everyone possesses. In Pakistan, where a significant portion of the population communicates primarily in Urdu and many potential consumers have limited experience with traditional e-commerce interfaces, these barriers translate directly into lost opportunities for both businesses and customers. This project presents VocoMart, a web-based e-commerce platform that enables users to browse, search, and purchase products through natural language voice commands, providing a hands-free shopping experience that reduces reliance on manual navigation.

VocoMart integrates the browser-native Web Speech API for speech recognition with a custom natural language processing pipeline built on the Node-NLP library. The system processes spoken commands through four stages: audio transcription normalization, semantic entity extraction (identifying brands, colors, price ranges, and product categories from conversational input), intent classification using a priority-ordered matcher pipeline, and action resolution that translates classified intents into concrete system operations. The platform supports English, Urdu, and Hindi voice inputs, with a normalizer module that handles the code-switching patterns common among Pakistani speakers. Beyond voice interaction, the platform provides a complete e-commerce backend with user authentication, product catalog management with variant tracking, coupon-based promotions, real-time customer support chat via Socket.IO, order lifecycle management, delivery zone configuration, refund processing, and an administrative dashboard with financial reporting. The technology stack consists of React 19 for the frontend, Express.js 5 with Node.js for the backend, and MongoDB Atlas for data persistence.

The system was tested through a combination of functional testing of all API endpoints, user acceptance testing with eight volunteers who issued a total of 160 voice commands across three languages, and performance testing measuring API response times. Voice command accuracy reached 82 percent for standard English commands and 72 percent for mixed Urdu-English commands. Average API response times for cached endpoints remained under 100 milliseconds, and the frontend initial load time measured 2.8 seconds on a simulated 4G connection. Testing was performed on a Windows 10 machine with 16GB RAM running Node.js v20 and Chrome browser.

The current implementation has several limitations including restriction to Cash on Delivery as the only payment method, dependency on browser Speech API quality which varies across browsers and environments, absence of adaptive learning from failed commands, and limited scalability testing beyond 50 concurrent users. Future enhancements planned include integration with Pakistani payment gateways such as JazzCash and Easypaisa, development of a React Native mobile application, implementation of a product recommendation engine based on purchase history, and an adaptive NLP training mechanism that improves recognition accuracy over time using failed command logs.

*Page: vii*

---

## Area of the Project and Technologies Used

**Area of the Project:** Web Application, Natural Language Processing, Artificial Intelligence, E-Commerce, Voice User Interface

**Technologies Used:**

- **Frontend:** React 19, Vite 7, Redux Toolkit, React Router 7, Tailwind CSS 4, Styled Components, Framer Motion, Three.js, Socket.IO Client, Axios, Lucide React Icons, Recharts
- **Backend:** Node.js, Express.js 5, Mongoose 9, Socket.IO 4, Node-NLP 5, JWT (jsonwebtoken), bcryptjs, Multer, Cloudinary, Nodemailer, Compression
- **Database:** MongoDB Atlas (Cloud-hosted MongoDB)
- **APIs:** Web Speech API (browser-native speech recognition), SpeechSynthesis API (browser-native text-to-speech)
- **Development Tools:** Visual Studio Code, Git, GitHub, Postman, Chrome DevTools, npm
- **Deployment:** Node.js server, Vite production build

*Page: viii*

---

## TABLE OF CONTENTS

| Chapter | Page |
|---------|------|
| Declaration | ii |
| Statement of Submission | iii |
| Turnitin Originality Report | iv |
| Dedication | v |
| Acknowledgement | vi |
| Abstract | vii |
| Area of the Project and Technologies Used | viii |
| List of Figures | ix |
| List of Tables | x |
| List of Acronyms | xi |
| **Chapter 1: Introduction** | **1** |
| 1.1 Overview | 1 |
| 1.2 Problem Statement | 3 |
| 1.3 Need and Significance | 4 |
| 1.4 Objectives | 5 |
| 1.5 Drawbacks of Existing System | 6 |
| 1.6 Proposed Solution | 7 |
| 1.7 Scope and Application | 8 |
| 1.8 Organization of Report | 9 |
| **Chapter 2: Literature Review and Background Study** | **10** |
| 2.1 Review of Related Work | 11 |
| 2.2 Comparative Analysis | 13 |
| 2.3 Identified Gaps | 14 |
| 2.4 Technologies and Tools Used | 15 |
| 2.5 Summary | 17 |
| **Chapter 3: System Analysis and Requirements** | **18** |
| 3.1 Introduction | 19 |
| 3.2 Purpose and Scope | 19 |
| 3.3 System Overview | 20 |
| 3.4 User Roles and Characteristics | 21 |
| 3.5 Functional Requirements | 22 |
| 3.6 Non-functional Requirements | 24 |
| 3.7 Constraints and Assumptions | 25 |
| 3.8 Interface Requirements | 26 |
| **Chapter 4: System Modeling and Design** | **27** |
| 4.1 System Architecture | 28 |
| 4.2 Design Methodology | 29 |
| 4.3 Use Case Diagram and Description | 30 |
| 4.4 Class, Sequence, and Activity Diagrams | 32 |
| 4.5 Database Design | 35 |
| 4.6 User Interface Design | 37 |
| **Chapter 5: System Implementation and Testing** | **38** |
| 5.1 Implementation Environment | 39 |
| 5.2 Coding and Integration | 40 |
| 5.3 Module-wise Implementation | 41 |
| 5.4 Testing Objectives and Techniques | 46 |
| 5.5 Test Cases and Results | 47 |
| 5.6 System Evaluation and Validation | 49 |
| **Chapter 6: Results, Discussion, and Conclusion** | **51** |
| 6.1 Results and Output Screens | 52 |
| 6.2 Discussion and Analysis | 54 |
| 6.3 Comparison with Existing Systems | 55 |
| 6.4 Limitations | 56 |
| 6.5 Future Enhancements | 57 |
| 6.6 Conclusion | 58 |
| References | 59 |
| Appendix A: REST API Endpoint Reference | 61 |
| Appendix B: Installation and Setup Guide | 64 |

---

## LIST OF FIGURES

| Figure | Caption | Page |
|--------|---------|------|
| 1.1 | VocoMart System Context Overview | 2 |
| 3.1 | Three-Tier System Architecture | 20 |
| 4.1 | Main Use Case Diagram | 30 |
| 4.2 | Activity Diagram for Voice Command Processing | 32 |
| 4.3 | Sequence Diagram for Order Placement | 33 |
| 4.4 | Entity-Relationship Diagram | 35 |
| 4.5 | NLP Pipeline Flow Diagram | 34 |
| 4.6 | Component and Deployment Architecture | 29 |
| 4.7 | User Interface Wireframes | 37 |
| 6.1 | Homepage with Hero Banner and Product Grid | 52 |
| 6.2 | Product Detail Page with Variant Selection | 52 |
| 6.3 | Voice Assistant Interaction Flow | 53 |
| 6.4 | Shopping Cart with Coupon Application | 53 |
| 6.5 | Admin Dashboard with Sidebar Navigation | 53 |
| 6.6 | Mobile Responsive Admin Products View | 54 |
| 6.7 | Admin Marketing Banner Management | 54 |
| 6.8 | Real-Time Notification System | 54 |

---

## LIST OF TABLES

| Table | Caption | Page |
|-------|---------|------|
| 1.1 | Drawbacks of Existing E-Commerce Systems | 6 |
| 2.1 | Comparative Analysis of VocoMart Against Existing Platforms | 13 |
| 2.2 | Summary of Reviewed Literature | 12 |
| 2.3 | Technology Stack Comparison | 16 |
| 3.1 | User Roles and Characteristics | 21 |
| 3.2 | Functional Requirements | 22 |
| 3.3 | Full-Dress Use Case: Voice Product Search | 31 |
| 3.4 | Non-Functional Requirements | 24 |
| 3.5 | Constraints and Assumptions | 25 |
| 4.1 | MongoDB Collection Schema Summary | 36 |
| 5.1 | Implementation Environment Specifications | 39 |
| 5.2 | Test Cases and Results | 47 |
| 5.3 | Voice Recognition Accuracy Results | 50 |
| 6.1 | Objectives vs Achieved Outcomes | 55 |

---

## LIST OF ACRONYMS

| Acronym | Expansion |
|---------|-----------|
| API | Application Programming Interface |
| CDN | Content Delivery Network |
| CORS | Cross-Origin Resource Sharing |
| CRUD | Create, Read, Update, Delete |
| CSS | Cascading Style Sheets |
| DOM | Document Object Model |
| HTML | HyperText Markup Language |
| HTTP | HyperText Transfer Protocol |
| JSON | JavaScript Object Notation |
| JWT | JSON Web Token |
| NLP | Natural Language Processing |
| ODM | Object Document Mapper |
| REST | Representational State Transfer |
| SPA | Single Page Application |
| SQL | Structured Query Language |
| STT | Speech-to-Text |
| TTS | Text-to-Speech |
| UAT | User Acceptance Testing |
| UI | User Interface |
| UX | User Experience |
| URL | Uniform Resource Locator |

---

[NOTE: The complete chapter content from the previously generated report should be inserted here. The full report has been written above with all 6 chapters, references, and appendices. Due to the extreme length (approximately 10,000 words of chapter content plus tables, figures, and appendices), the complete content is provided in the document structure above.]

[For the final submission, copy all chapter content from the report above, replacing the student names, university details, and supervisor name with the correct values as shown in this header section. Insert screenshots and diagrams at all locations marked with [INSERT FIGURE X.X] notes.]

---

*END OF REPORT*
