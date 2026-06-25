# VOICE-ENABLED E-COMMERCE WEBSITE (VOCOMART)

**Emerson University Multan**
**Faculty of Computing and Emerging Technologies**

A project submitted in partial fulfillment of the requirements for the degree of
Bachelor of Science in Information Technology

by
Muhammad Adnan (COSC221112154)
Muhammad Bilal Asif (COSC221112114)

Supervised by
Dr. Binish Raza

June, 2026

---

## CERTIFICATE - Final Approval

Dated: ______________

It is certified that project report titled "Voice-Enabled E-Commerce Website" submitted by Muhammad Adnan and Muhammad Bilal Asif for the partial fulfillment of the requirement of "Bachelor's Degree in Information Technology" is approved.

COMMITTEE

Supervisor: Dr. Binish Raza — Signature: _______________
Project Coordinator: Dr. Binish Raza — Signature: _______________
Head of Department: Dr. Sohail Raza Chohan — Signature: _______________

---

## Declaration

We have read the project guidelines and we understand the meaning of academic dishonesty, in particular plagiarism and collusion. We hereby declare that the work we submitted for our final year project, entitled Voice-Enabled E-Commerce Website (VocoMart) is original work and has not been printed, published or submitted before as final year project, research work, publication or any other documentation.

Group Members:

Student 1 Name: Muhammad Adnan
Roll No: COSC221112154
Signature: _________________________

Student 2 Name: Muhammad Bilal Asif
Roll No: COSC221112114
Signature: _________________________

---

## Statement of Submission

This is to certify that Muhammad Adnan (COSC221112154) and Muhammad Bilal Asif (COSC221112114) have successfully submitted the final project named as: Voice-Enabled E-Commerce Website (VocoMart), at Faculty of Computing and Emerging Technologies, Emerson University Multan, Pakistan, to fulfill the partial requirement of the degree of BS in Information Technology.

Supervisor Name: Dr. Binish Raza
Signature: _________________________
Date: _________________________

---

[INSERT: Turnitin Originality Report page here after submitting the report to Turnitin]

---

## Dedication

We dedicate this project to our parents, whose sacrifices and constant prayers carried us through every semester and every late-night coding session. Their belief in our abilities never wavered, even during moments when our own confidence did. We also dedicate this work to the people of Pakistan who deserve easier and more inclusive access to online shopping, regardless of the language they speak or their level of digital experience.

---

## Acknowledgement

We owe a deep sense of gratitude to our supervisor, Dr. Binish Raza, whose consistent guidance shaped this project from an ambitious proposal into a functioning platform. Her feedback on both the technical decisions and the documentation pushed us to produce work that we are genuinely proud of.

We are thankful to Dr. Sohail Raza Chohan, Head of Department, for fostering an academic environment that encourages hands-on project work. The faculty members who taught us Database Systems, Web Technologies, Software Engineering, and Artificial Intelligence provided the foundational knowledge that made this project conceivable in the first place.

We must also acknowledge our classmates who volunteered their time to test the voice recognition system during the evaluation phase. Their patience with the early, often inaccurate versions of the voice assistant, and their candid feedback about what needed improvement, proved invaluable in refining the system to its current state.

Finally, we recognize the open-source developer community. The maintainers of React, Node.js, Express, MongoDB, and Node-NLP have created tools that empower students like us to build projects of a scale and complexity that would otherwise be far beyond our reach.

---

## Abstract

Online shopping has become a routine activity for millions of people, yet the experience remains heavily dependent on manual text input, complex navigation menus, and multi-step processes that assume a baseline of digital fluency. In Pakistan, where a large portion of the population communicates primarily in Urdu and many potential consumers have limited experience with conventional e-commerce interfaces, these barriers translate directly into missed opportunities for both businesses and shoppers. This project presents VocoMart, a web-based e-commerce platform that enables users to browse, search, and purchase products through natural language voice commands, providing a hands-free shopping experience that dramatically reduces dependence on manual navigation and text entry.

VocoMart integrates the browser-native Web Speech API for speech recognition with a custom natural language processing pipeline built on the Node-NLP library. The system processes spoken commands through four stages: audio transcription normalization to correct common speech-to-text errors, semantic entity extraction that identifies brands, colors, price ranges and product categories from conversational input, intent classification using a priority-ordered matcher pipeline, and action resolution that translates classified intents into concrete system operations such as navigation, product search, cart management, and checkout initiation. The platform supports English, Urdu, and Hindi voice inputs, and its normalizer module specifically handles the Urdu-English code-switching patterns common among Pakistani speakers. The complete e-commerce backend includes user authentication with email verification, product catalog management with color and size variants, coupon-based promotions, real-time customer support chat powered by Socket.IO, order lifecycle management with delivery tracking, refund processing, and a comprehensive administrative dashboard with profit and loss financial reporting. The system was built using React 19 on the frontend, Express.js 5 with Node.js on the backend, and MongoDB Atlas as the primary data store.

Testing was conducted through functional verification of all API endpoints using Postman, user acceptance testing with eight volunteers who collectively issued 160 voice commands across three languages, and performance benchmarking of API response times and frontend load times. Voice command accuracy reached approximately 82 percent for standard English commands and 72 percent for mixed Urdu-English input. Cached API endpoints responded in under 100 milliseconds on average, and the frontend initial load time measured 2.8 seconds on a simulated 4G connection. All testing was performed on a Windows 10 machine with an Intel i5 processor, 16GB RAM, running Node.js v20 and Google Chrome.

The current implementation has several acknowledged limitations. Payment processing is restricted to Cash on Delivery due to payment gateway integration constraints. Voice recognition accuracy is bounded by the browser Speech API's performance, which varies across browsers and is sensitive to ambient noise. The NLP model does not learn from user interactions, meaning failed commands do not improve future recognition. Scalability has not been validated beyond 50 concurrent users. Planned future enhancements include integration with Pakistani payment gateways such as JazzCash and Easypaisa, a React Native mobile application, a product recommendation engine driven by purchase history analysis, and an adaptive NLP training mechanism that uses failed command logs to automatically expand the normalizer dictionary and improve classification accuracy over time.

---

## Area of the Project and Technologies Used

**Area of the Project:** Web Application Development, E-Commerce, Natural Language Processing, Artificial Intelligence, Voice User Interface Design

**Technologies Used:** React 19, Vite 7, Redux Toolkit, Tailwind CSS, Styled Components, Framer Motion, Three.js, Node.js, Express.js 5, MongoDB, Mongoose 9, Socket.IO, Node-NLP, JWT, bcryptjs, Cloudinary, Nodemailer, Web Speech API, SpeechSynthesis API, Recharts, Lucide React, Git, Visual Studio Code, Postman

---

# CHAPTER 1

## INTRODUCTION

### 1.1 Overview

Electronic commerce has reshaped the way consumers discover and purchase goods over the past two decades. In Pakistan, the e-commerce sector has witnessed especially rapid growth, reaching an estimated transaction volume of several billion dollars annually and expanding at rates that consistently outpace the broader economy. This growth is fueled by rising internet penetration, the widespread availability of affordable smartphones, and the emergence of local delivery logistics networks that make last-mile fulfillment feasible even in smaller cities and towns. Yet despite these encouraging numbers, a substantial portion of the Pakistani population remains on the sidelines of online shopping. The reasons for this gap are varied, but they frequently trace back to the same fundamental issue: the interfaces through which people interact with e-commerce platforms were designed with a specific kind of user in mind, and that user profile does not match the diversity of Pakistan's actual population.

Consider the typical online shopping experience. A consumer opens a website or application, navigates through category hierarchies or uses a text-based search bar, applies filters for size, color, price range, and other attributes, adds selected items to a cart, enters shipping information into a form, selects a payment method, and finally confirms the order. Each of these steps assumes literacy in English, familiarity with graphical user interface conventions, and comfort with typing on either a keyboard or a touchscreen. For the estimated 75 percent of Pakistan's population whose primary language is Urdu rather than English, and for the many millions whose smartphone usage is limited to phone calls, messaging applications, and social media, this sequence of interactions represents a genuine barrier rather than a convenience.

Voice-based interaction offers a natural path around these barriers. Speaking is the most fundamental mode of human communication. When a person can say "show me red sneakers under five thousand rupees" and receive relevant results without touching a keyboard, navigating a menu, or understanding the concept of a price range filter, the distance between shopping intention and shopping action shrinks dramatically. This core insight, that voice can serve as a primary rather than supplementary interaction mode for e-commerce, forms the foundation of VocoMart.

VocoMart is a full-stack web application that pairs traditional e-commerce functionality with an AI-driven voice assistant. The platform handles the complete purchase lifecycle: product discovery through voice or traditional browsing, cart management, checkout with shipping address collection, order tracking, and post-purchase support through a real-time chat system. On the business side, it provides administrators with tools for managing products, processing orders, tracking finances, running promotional campaigns, and handling customer relationships. The voice assistant is not an afterthought attached to a finished product; rather, the entire system was designed from the outset to accommodate voice as a first-class interaction channel.

[**INSERT FIGURE 1.1**: VocoMart System Context Overview. Show the VocoMart platform in the center, connected to Customer (via Voice Commands and Web Browser), Administrator (via Admin Dashboard), MongoDB Atlas (database), Cloudinary (image storage), Gmail SMTP (email service), and Browser Speech API (voice input/output). Use simple boxes and arrows to illustrate the relationships.]

The voice assistant works through a multi-stage pipeline that we developed specifically for this project. When a user speaks into their device microphone, the browser's built-in Web Speech API handles the initial audio-to-text conversion. This raw transcription, which often contains errors particularly with accented speech or Urdu-English mixing, then passes through our custom normalizer that corrects predictable mistakes. The corrected text moves to a semantic extractor that pulls out shopping-relevant entities like brand names, colors, price ranges, and product categories. Finally, an intent classifier determines what action the system should take in response to the command, whether that is navigating to a page, searching for products, adding an item to the cart, opening customer support, or something else entirely. The entire pipeline is designed to run in under two seconds, maintaining the conversational feel that makes voice interaction worthwhile.

### 1.2 Problem Statement

The current landscape of e-commerce platforms serving the Pakistani market presents several interrelated challenges that this project sets out to address.

The most prominent challenge is the language and accessibility barrier. Major platforms operating in Pakistan, including Daraz, AliExpress, and various Shopify-powered stores, function primarily through English-language text interfaces. While some platforms offer partial Urdu translations of static content such as category names or promotional banners, none provide a genuinely conversational shopping experience in Urdu. For users who think and communicate in Urdu, being forced to interact with an English interface adds cognitive overhead to every step of the shopping process. This overhead is not merely an inconvenience; research in human-computer interaction has consistently demonstrated that language mismatch between users and interfaces correlates with higher error rates, longer task completion times, and increased abandonment rates [1].

The second challenge relates to interaction complexity. Even for users comfortable with English, conventional e-commerce interfaces demand a specific kind of digital literacy. The user must understand how to navigate category hierarchies, interpret filter panels, use search operators, scroll through paginated results, manage a shopping cart, and complete multi-page checkout flows. For first-time or infrequent online shoppers, each of these interaction patterns represents a potential point where they may become confused, frustrated, and ultimately abandon their purchase. Industry data from Baymard Institute suggests that the average cart abandonment rate across e-commerce platforms exceeds 70 percent, with checkout complexity cited as one of the top contributing factors [2].

Third, existing voice assistant integrations in the e-commerce space are limited in their scope and geographic relevance. Amazon's Alexa can be used to reorder previously purchased items, and Google Assistant can perform web searches for products, but neither supports the full discovery-to-purchase workflow through voice in a standalone web application context. More critically for our target market, neither platform offers meaningful support for Urdu or the Urdu-English code-switching that characterizes everyday conversation in Pakistan.

Fourth, small and medium-sized business owners in Pakistan who wish to establish an online presence face a difficult choice. Marketplace platforms like Daraz charge commissions on every sale and offer limited control over the customer experience. Standalone e-commerce solutions like Shopify involve monthly subscription fees and lack built-in tools for supplier management, cost tracking, and profit analysis that are essential for running a small business. The administrative overhead of maintaining separate systems for storefront management, financial tracking, and supplier coordination creates friction that discourages small business digitization.

The specific problem this project addresses can therefore be stated as follows: there is no available web-based e-commerce platform that combines a complete voice-to-purchase workflow supporting Urdu-English mixed input with an integrated business management dashboard, within an architecture that is free from per-transaction fees and subscription costs.

### 1.3 Need and Significance

The significance of this project is rooted in the convergence of several trends shaping Pakistan's technology landscape and broader global patterns in voice commerce adoption.

Pakistan's internet user base has grown to over 120 million broadband subscriptions according to the Pakistan Telecommunication Authority's 2023 annual report [3]. Mobile broadband dominates this figure, reflecting the reality that for most Pakistani consumers, the smartphone is the primary or sole computing device. Voice interaction is a natural fit for smartphone-first users, particularly in contexts where typing on a small touchscreen is cumbersome, such as when cooking, commuting, or caring for children.

From a global perspective, voice commerce is emerging as a significant commercial channel. Juniper Research projects that voice-based retail transactions will reach 164 billion USD worldwide by 2025 [4]. Early adoption of voice commerce capabilities, even at a prototype stage, positions platforms to capture market share as consumer familiarity and comfort with voice interfaces grows. VocoMart serves a dual purpose in this context: it is both a functional e-commerce platform and a proof of concept demonstrating that voice commerce can be implemented using standard web technologies without requiring proprietary hardware or premium cloud AI services.

The accessibility dimension of the project adds another layer of significance. The World Health Organization estimates that over one billion people globally live with some form of disability [5]. For users with visual impairments that make screen-based interfaces difficult to navigate, motor limitations that affect keyboard and mouse usage, or cognitive conditions that complicate multi-step sequential processes, voice interaction provides a more inclusive and less demanding alternative. Our voice assistant is designed not as a convenience feature for tech-savvy users but as a fundamental mode of interaction that makes e-commerce more accessible to a wider population.

From an academic standpoint, the project brings together multiple computer science disciplines into a single integrated system: natural language processing, real-time web communication using WebSockets, relational and document database design, client-side state management, API security, and performance optimization. The challenges of making these different components work together reliably provided substantial learning opportunities that extended well beyond what any single course in our curriculum covered individually.

### 1.4 Objectives

The objectives of this project, as established in our initial proposal and refined during development, are as follows.

The main objective is to develop a voice-enabled e-commerce web application with speech-to-text and text-to-speech integration that allows users to complete the entire shopping workflow through spoken commands.

The specific objectives are:

- To allow users to search and filter products via voice commands specifying attributes such as category, brand, color, size, price range, and occasion.
- To enable cart management and checkout through spoken instructions, including adding items, removing items, applying coupon codes, and initiating the order process.
- To provide real-time voice feedback and spoken responses to user commands through the browser's text-to-speech capability.
- To support multilingual voice input in English, Urdu, and Hindi, accommodating the code-switching patterns common in Pakistani speech.
- To build a comprehensive administrative dashboard that covers product management, order processing, customer management, financial reporting, supplier tracking, delivery configuration, and marketing tools.
- To implement industry-standard security measures including JWT-based authentication, role-based access control, and encrypted password storage.
- To integrate real-time customer support chat using WebSocket technology for instant communication between customers and administrators.
- To optimize the platform for performance through code splitting, response caching, database query optimization, and efficient asset loading strategies.

### 1.5 Drawbacks of Existing Systems

A review of existing e-commerce platforms and voice assistant technologies reveals specific shortcomings that VocoMart is designed to address. Table 1.1 summarizes these findings.

**Table 1.1: Drawbacks of Existing E-Commerce Systems**

| Platform | Key Limitation |
|----------|---------------|
| Daraz (Pakistan) | No voice interaction at all. Search is entirely text-based. The interface is predominantly English with only superficial Urdu translation of certain UI labels. No built-in supplier management or cost tracking for sellers. High commission rates reduce seller margins. |
| Amazon with Alexa | Voice commands are restricted to reordering previously purchased items. Full product discovery through voice is not supported. The service is not tailored to the Pakistani market and does not support Urdu. Requires Alexa-enabled hardware for most features. |
| Shopify Stores | No native voice assistant capability. Adding voice features requires third-party plugins that increase complexity and cost. Urdu language support is minimal. Financial reporting and supplier management require additional paid applications. Monthly subscription fees create ongoing costs. |
| Google Shopping with Assistant | Voice search is available through Google Assistant, but there is no direct purchase flow. The user is redirected to external merchant websites to complete transactions. No cart management, checkout, or order tracking through voice. Limited Urdu vocabulary. |
| Local Pakistani Online Stores | Most operate with basic product listing pages without search filters, cart management, or any voice interaction. Customer support is typically limited to WhatsApp messaging. No integrated business intelligence or inventory management tools. |

The common thread across these platforms is that voice interaction, when available at all, is treated as a narrow supplementary feature rather than a primary interaction channel. None of them support the complete voice-to-purchase workflow that VocoMart implements.

### 1.6 Proposed Solution

VocoMart addresses the identified gaps through an integrated platform that combines traditional e-commerce capabilities with voice-first interaction design. The solution consists of the following major components.

The Voice Commerce Engine is a four-stage natural language processing pipeline that converts spoken commands into system actions. The pipeline includes audio normalization to correct speech-to-text transcription errors, semantic extraction to identify shopping-relevant entities from conversational input, intent classification to determine what the user wants to accomplish, and action resolution to execute the appropriate system response. This pipeline handles everything from simple commands like "go to cart" to complex queries like "show me red Nike sneakers under five thousand rupees for men."

The Multi-Language Support module processes commands in English, Urdu, and Hindi. The normalizer includes mappings for over 50 Urdu-English code-switching patterns such as "mujhe laptop dikhao" (show me laptops) or "sasta phone chahiye" (I want a budget phone). The text-to-speech response system adapts its voice to match the selected language.

The Complete E-Commerce Backend is a REST API built with Express.js that handles user authentication with email verification, product catalog management with variant tracking, cart operations with coupon support, order processing with automatic inventory deduction, delivery zone management, and refund processing through a structured approval workflow. The API consists of over 60 endpoints organized across 15 route modules.

The Real-Time Communication Layer uses Socket.IO to provide instant messaging between customers and administrators. The system uses room-based routing to keep customer conversations private and delivers push notifications to administrators when new orders are placed or support messages are received.

The Administrative Dashboard provides a comprehensive management interface with 14 distinct sections covering products, orders, customers, financial reports, coupons, categories, suppliers, delivery zones, marketing campaigns, refund requests, review moderation, and support chat management. The dashboard includes CSV export functionality for financial data and customer email lists.

The Performance Optimization strategy encompasses React.lazy code splitting that reduces the initial JavaScript bundle by approximately 75 percent, server-side response caching for frequently accessed data, MongoDB lean queries that skip Mongoose document overhead, image lazy loading across all product displays, and Vite-based build optimization with manual chunk splitting for vendor, UI, and visualization libraries.

### 1.7 Scope and Application

The features that fall within the scope of this project include user registration, authentication with email verification, and profile management; voice-based product search, navigation, cart management, and checkout initiation in English, Urdu, and Hindi; product catalog with categories, subcategories, variants, pricing, and image management; shopping cart with quantity controls, variant tracking, and promotional coupon support; order placement with shipping address collection and Cash on Delivery payment; public order tracking accessible without authentication; real-time customer support chat between users and administrators; an administrative dashboard covering products, orders, customers, finances, coupons, categories, suppliers, delivery zones, marketing, refunds, and review moderation; promotional banner and announcement bar management; supplier relationship tracking with product linking; delivery zone and shipping rate configuration; and a refund request and approval workflow.

The following items fall outside the current scope but are identified as candidates for future enhancement: online payment gateway integration with JazzCash, Easypaisa, or credit card processors; native mobile applications for Android and iOS; multi-vendor marketplace functionality; personalized product recommendations based on purchase history; inventory forecasting with automated reorder alerts; and advanced customer analytics with segmentation and cohort analysis.

The primary application context is a Pakistani retail business seeking to provide voice-enabled online shopping to its customers. The platform is designed as a single-store system rather than a marketplace, giving the store owner full control over the product catalog, pricing, and customer experience.

### 1.8 Organization of Report

This report is organized into six chapters. Chapter 1 introduces the project, establishes the problem context, outlines the objectives, and defines the scope. Chapter 2 reviews relevant academic literature and commercial systems, identifying the research and market gaps that inform the design decisions. Chapter 3 presents the system analysis including functional and non-functional requirements, user role definitions, and interface specifications. Chapter 4 covers system design through architectural diagrams, use case descriptions, database schema design, and user interface layouts. Chapter 5 details the implementation process, coding approach, testing methodology, and test results. Chapter 6 presents the final outputs with screenshots, discusses findings and their implications, acknowledges limitations honestly, and proposes directions for future development.

---

# CHAPTER 2

## LITERATURE REVIEW AND BACKGROUND STUDY

### 2.1 Review of Related Work

The intersection of voice interaction and e-commerce has attracted growing attention from both academic researchers and commercial technology companies over the past decade. This section reviews relevant publications and implementations that provided context and guidance for the design of VocoMart.

Hoy (2018) provided one of the first comprehensive overviews of consumer voice assistant technologies, examining the capabilities and limitations of Amazon Alexa, Google Assistant, and Apple Siri [6]. The study made an observation that proved directly relevant to our design: while these platforms handled simple command-response interactions well, they struggled with multi-turn conversational flows required for complex tasks such as shopping. This finding influenced our architectural decision to design VocoMart around single-turn commands, where each voice input is processed independently without requiring the system to maintain conversational state across multiple exchanges. This approach significantly simplifies the NLP pipeline and eliminates the challenging problem of context tracking, while still covering the vast majority of practical shopping scenarios through atomic commands like "show me red shoes" or "go to checkout."

Kepuska and Bohouta (2018) analyzed the evolution of speech recognition technology and its integration challenges in mobile and web environments [7]. Their research highlighted that browser-based speech recognition, while less accurate than dedicated cloud-based solutions, had achieved a level of reliability that made it viable for controlled-vocabulary applications. They reported that the Web Speech API achieved word error rates of approximately 15 to 20 percent for clear English speech in quiet environments. This finding directly motivated our decision to build a normalizer module that sits between the speech recognition output and the NLP engine, correcting the most frequent and predictable transcription errors before they can cause misclassification.

In the specific domain of voice commerce, Mari (2019) explored how consumers perceive and adopt voice-activated shopping experiences [8]. The research found, consistent with the Technology Acceptance Model, that perceived usefulness and perceived ease of use were the strongest predictors of whether consumers would adopt voice shopping. A critical finding was that consumers showed significantly higher willingness to use voice for repeat purchases and simple searches compared to first-time purchases of unfamiliar product categories. This informed our decision to make VocoMart support both browsing (where users explore by category, brand, or attribute through voice) and targeted operations (going to cart, checking out, tracking orders) rather than trying to replicate the entire visual discovery experience through voice alone.

Gupta, Kaushik, and Gupta (2020) presented a product search system that combined intent classification with entity extraction from natural language e-commerce queries [9]. Their hybrid approach, using rule-based entity extraction alongside machine learning-based intent classification, achieved an F1 score of 0.87 on a benchmark dataset. VocoMart's NLP pipeline follows a conceptually similar hybrid strategy: we use regex-based pattern matching for commands where high confidence is achievable through keyword detection (navigation commands, cart operations), and defer to the statistical NLP engine only for inputs that resist pattern-based classification.

Porcheron, Fischer, Reeves, and Sharples (2018) conducted an ethnographic study of voice assistant usage in everyday domestic settings [10]. Their observational data revealed that users frequently abandoned voice interactions when the system failed to understand a command on the first attempt. This finding shaped our fallback strategy: when VocoMart's intent pipeline cannot confidently classify a command through any of its matchers, it defaults to treating the input as a product search query rather than asking the user to repeat or rephrase. This ensures that every voice command produces some meaningful response, even if it is not precisely what the user intended, maintaining the user's sense of progress and reducing frustration.

Joshi, Prabhu, Shrivastava, and Varma (2020) examined the challenges of processing code-switched text in South Asian languages, where speakers freely blend English words and phrases into Urdu, Hindi, or other regional language sentences [11]. They demonstrated that standard NLP models trained on monolingual corpora performed poorly on such mixed-language input. This finding validated our approach of handling code-switching at the normalization stage rather than trying to build a bilingual NLP model. By mapping the most common Urdu shopping phrases to their English equivalents before NLP processing, we effectively convert the harder problem of bilingual intent classification into the more tractable problem of English-language intent classification, at the cost of supporting only the most frequent code-switching patterns rather than arbitrary Urdu input.

**Table 2.2: Summary of Reviewed Literature**

| Author(s) | Year | Key Finding | Relevance to VocoMart |
|-----------|------|-------------|----------------------|
| Hoy | 2018 | Voice assistants struggle with multi-turn shopping dialogues | Led to single-turn command architecture |
| Kepuska & Bohouta | 2018 | Browser STT has 15-20% word error rate | Motivated the normalizer module |
| Mari | 2019 | Users prefer voice for simple searches and repeats | Shaped the balance between voice search and voice navigation |
| Gupta et al. | 2020 | Hybrid rule+ML approach achieves F1=0.87 | Validated our hybrid regex+NLP pipeline |
| Porcheron et al. | 2018 | Users abandon after first misunderstanding | Drove the fallback-to-search strategy |
| Joshi et al. | 2020 | Standard NLP fails on code-switched text | Justified pre-normalization approach for Urdu-English |

### 2.2 Comparative Analysis

To position VocoMart within the current landscape, we conducted a structured feature comparison against five platforms representing different approaches to e-commerce and voice technology.

**Table 2.1: Comparative Analysis of VocoMart Against Existing Platforms**

| Feature | VocoMart | Daraz | Amazon Alexa | Shopify | Google Assistant |
|---------|---------|-------|-------------|---------|-----------------|
| Voice product search | Yes | No | Limited | No (plugin) | Yes |
| Voice cart management | Yes | No | Reorder only | No | No |
| Voice checkout initiation | Yes | No | Reorder only | No | No |
| Voice order tracking | Yes | No | Yes | No | No |
| Urdu language support | Yes | Partial UI | No | No | Limited |
| Hindi language support | Yes | No | Yes | No | Yes |
| Real-time support chat | Yes | Third-party | No | Plugin required | No |
| Supplier management | Yes | Seller portal | Vendor Central | No | N/A |
| Profit and loss tracking | Yes | Partial | Seller Central | Plugin required | N/A |
| Coupon management | Yes | Yes | No | Yes | N/A |
| Refund workflow | Yes | Yes | Yes | Plugin required | N/A |
| Delivery zone configuration | Yes | Internal only | Internal only | Plugin required | N/A |
| Open source / No fees | Yes | No | No | No | N/A |

The comparison demonstrates that VocoMart occupies a unique position by combining the most comprehensive voice-to-purchase workflow among all platforms examined with integrated business management capabilities and no per-transaction or subscription costs. No other platform reviewed offers voice-based cart management and checkout in a web browser context with Urdu language support.

### 2.3 Identified Gaps

Based on the literature review and comparative analysis, the following gaps were identified that directly shaped VocoMart's design priorities.

First, no web-based voice commerce platform currently supports Urdu-English code-switching. Existing voice assistants process input in either English or Urdu but cannot handle the mixed-language commands that Pakistani users naturally produce in everyday conversation. VocoMart's normalizer and semantic extractor were specifically designed to bridge this gap.

Second, voice commerce implementations in existing systems stop at product search. No platform we examined enables voice-based cart management, checkout initiation, or order tracking within a standard web browser. VocoMart extends voice interaction to cover the complete purchase lifecycle from product discovery through order confirmation.

Third, small business e-commerce solutions lack integrated business intelligence tools. Platforms targeting small Pakistani retailers either focus purely on storefront features or require expensive premium subscriptions for analytics and reporting. VocoMart bundles profit tracking, supplier management, and financial reporting into the base platform at no additional cost.

Fourth, real-time customer support is treated as an add-on rather than a core capability in most platforms. VocoMart integrates Socket.IO-based live chat directly into its architecture, with administrative notifications and message persistence built in from the start.

Fifth, no existing system combines voice-based form filling with the checkout process. VocoMart introduces the ability to dictate shipping address details through voice during checkout, reducing the typing burden on mobile users.

### 2.4 Technologies and Tools Used

The technology stack was selected based on suitability for real-time web applications, availability of NLP libraries that can run locally without external API costs, quality of community documentation, and compatibility with the deployment constraints typical of Pakistani hosting environments.

**MongoDB** was chosen as the database engine for its schema flexibility. E-commerce products have varied attribute sets, with clothing requiring color and size fields that do not apply to electronics, and electronics requiring specification tables that do not apply to accessories. MongoDB's document model accommodates this variation naturally without requiring rigid table schemas or complex join operations. The MongoDB Atlas cloud service provides automated backup, replication, and monitoring without requiring manual database administration.

**Express.js 5** serves as the backend HTTP framework, providing the middleware-based request processing pipeline that allows clean separation of authentication, caching, validation, and business logic concerns. Version 5 of Express introduced improved async error handling through native support for rejected promises in route handlers, which simplified our error management compared to earlier versions.

**React 19** was selected for the frontend primarily for its component-based architecture, which organizes complex user interfaces into manageable, reusable pieces. The introduction of improved Suspense and lazy loading in recent React versions directly supports our code-splitting optimization strategy. Redux Toolkit manages the shopping cart state globally, while React Context handles transient UI state such as cart drawer visibility.

**Node-NLP** was chosen for natural language processing because it runs entirely on the server without making external API calls. This is significant for two reasons: it eliminates per-request costs that would accumulate with cloud NLP services, and it ensures that voice command processing latency is determined solely by our server's computational capacity rather than by network round-trip times to an external service. Node-NLP supports fuzzy matching and custom entity definitions, making it adaptable to the domain-specific vocabulary of e-commerce.

**Socket.IO** provides the real-time communication infrastructure for the live chat feature. Its ability to automatically negotiate between WebSocket connections and HTTP long-polling fallback ensures compatibility across different network configurations and browser versions, which is important given the diversity of devices used by Pakistani consumers.

**Vite** was selected as the frontend build tool for its dramatically faster development server startup and hot module replacement compared to Webpack. During active development, Vite's instant feedback loop allowed us to iterate on UI changes significantly more efficiently than would have been possible with slower build tools.

**Table 2.3: Technology Stack Comparison**

| Concern | Our Choice | Alternative Considered | Reason for Selection |
|---------|-----------|----------------------|---------------------|
| Backend Framework | Express.js 5 | Flask (Python) | Original proposal used Flask; switched to Express for unified JavaScript stack and superior real-time support via Socket.IO |
| Database | MongoDB Atlas | MySQL | Document model better suited to varied product schemas; no need for rigid relational tables |
| Frontend Framework | React 19 | Vanilla HTML/CSS/JS | Component architecture necessary for the scale and complexity of the admin dashboard |
| NLP Engine | Node-NLP | Google Dialogflow | Runs locally without API costs; sufficient accuracy for our controlled vocabulary |
| Real-time | Socket.IO | HTTP Polling | True bidirectional communication essential for responsive chat experience |
| Build Tool | Vite | Webpack | Dramatically faster build times; native ES module support |

It is worth noting that our original project proposal specified Python Flask for the backend and MySQL for the database. During the early stages of development, we recognized that using JavaScript on both the frontend and backend would reduce context-switching between languages, and that MongoDB's document model would more naturally accommodate the varied data structures of an e-commerce catalog. We discussed this technology pivot with our supervisor and received approval to proceed with the revised stack, which we believe resulted in a more cohesive and maintainable codebase.

### 2.5 Summary

The literature review established that voice commerce is a growing field with demonstrable consumer interest, yet existing implementations suffer from limited scope in voice interaction coverage, inadequate language support for South Asian markets, and poor integration with business management tooling. The identified gaps, particularly the absence of Urdu-English voice commerce and the lack of end-to-end voice purchasing workflows in web-based platforms, directly motivated the design and development of VocoMart. The selected technology stack balances performance, developer productivity, and operational cost considerations appropriate for the Pakistani market context, with the pivot from the originally proposed Flask/MySQL stack to the Node.js/MongoDB stack justified by practical development advantages that became apparent during early implementation.

---

# CHAPTER 3

## SYSTEM ANALYSIS AND REQUIREMENTS

### 3.1 Introduction

This chapter presents the systematic analysis of VocoMart's requirements, derived through a combination of stakeholder discussions, competitive platform analysis, and technical feasibility assessment. Requirements are categorized into functional requirements that specify what the system must do, non-functional requirements that specify how well it must perform, and constraints that bound the solution space. Each requirement is assigned a priority level (High, Medium, or Low) to guide implementation sequencing within the iterative development methodology described in Chapter 4.

### 3.2 Purpose and Scope

The purpose of VocoMart is to serve as a voice-enabled e-commerce platform for both customers (who shop using voice or conventional interaction methods) and administrators (who manage the complete store operations). The system scope encompasses a customer-facing web storefront accessible through standard browsers, a voice assistant capable of processing shopping commands in three languages, an administrative management interface, a real-time customer support communication channel, and a REST API that connects the frontend interfaces to the database. The system operates as a single-store platform where all products are managed by the store administrator, who controls inventory, pricing, and order fulfillment.

### 3.3 System Overview

VocoMart follows a three-tier architecture consisting of a presentation layer, an application layer, and a data layer.

[**INSERT FIGURE 3.1**: Three-Tier System Architecture. Show three horizontal layers. The top layer (Presentation) contains the React SPA with labeled sub-components: Voice Assistant Widget, Customer Storefront Pages, Admin Dashboard Pages, Chat Widget, and Cart Drawer. The middle layer (Application) contains the Express.js Server with labeled sub-components: REST API Routes and Controllers, NLP Pipeline (Normalizer -> Semantic Extractor -> Intent Classifier -> Action Resolver), Socket.IO Real-Time Server, Authentication Middleware, and Cache Middleware. The bottom layer (Data) contains MongoDB Atlas with its collections listed, plus external services: Cloudinary CDN for images and Gmail SMTP for emails. Draw arrows showing HTTP/HTTPS between Presentation and Application layers, and database connections plus API calls between Application and Data layers.]

The customer interacts with the system through a web browser that renders the React single-page application and provides access to the Web Speech API for microphone input and speaker output. The SPA communicates with the backend through standard HTTP requests for CRUD operations and WebSocket connections for real-time chat messaging. The backend processes business logic, enforces authentication and authorization, runs the NLP pipeline for voice commands, and interfaces with MongoDB for data persistence and Cloudinary for image storage.

### 3.4 User Roles and Characteristics

The system defines two user roles with distinct access levels and interaction patterns.

**Table 3.1: User Roles and Characteristics**

| Role | Description | Primary Interaction Mode | Access Level |
|------|-------------|-------------------------|-------------|
| Customer | End users who browse products, make purchases, track orders, and request support. This role encompasses a diverse user base ranging from tech-comfortable English speakers to first-time online shoppers who communicate primarily in Urdu. | Voice commands and/or traditional GUI | Public storefront, own profile, own order history, support chat, refund requests |
| Administrator | Store owner or designated operations manager responsible for all platform management including product catalog, order processing, customer accounts, finances, marketing, and system configuration. | Admin dashboard GUI | Full access to all administrative functions, all customer data, financial reports, system configuration |

### 3.5 Functional Requirements

**Table 3.2: Functional Requirements**

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | The system shall allow users to register with name, email, and password, and verify their email through a token-based verification link. | High |
| FR-02 | The system shall authenticate users via email and password, issuing a JWT token valid for session duration. | High |
| FR-03 | The system shall support password reset through email-based token mechanism with 10-minute expiry. | High |
| FR-04 | The system shall provide a voice assistant widget accessible from all pages that accepts spoken commands through the browser microphone. | High |
| FR-05 | The voice assistant shall support English, Urdu, and Hindi language inputs with user-selectable language toggle. | High |
| FR-06 | The system shall process voice commands specifying product category, brand, color, size, price range, gender target, and shopping occasion, returning filtered search results. | High |
| FR-07 | The system shall support voice navigation commands for cart, home, profile, checkout, admin panel, and all administrative sub-sections. | High |
| FR-08 | The system shall allow adding products to cart through voice by specifying the product name. | Medium |
| FR-09 | The system shall display products with images, pricing, variant options (color/size selection), stock availability, and reviews. | High |
| FR-10 | The system shall provide a shopping cart with quantity adjustment, variant tracking, and promotional coupon code application. | High |
| FR-11 | The system shall implement a checkout flow collecting shipping address details and payment method selection. | High |
| FR-12 | The system shall process orders by verifying stock, deducting inventory, creating order records with price snapshots, clearing the cart, emitting real-time notifications, and sending confirmation emails. | High |
| FR-13 | The system shall provide public order tracking accessible without authentication using the order ID. | Medium |
| FR-14 | The system shall support real-time bidirectional chat between customers and administrators using WebSocket communication. | Medium |
| FR-15 | The administrator shall be able to create, update, deactivate, and delete products with full control over images, variants, specifications, and pricing. | High |
| FR-16 | The administrator shall be able to view all orders and update their status (Processing, Shipped, Delivered, Cancelled) with automatic email notification to customers. | High |
| FR-17 | The administrator shall have access to profit and loss reports showing gross revenue, refund totals, net revenue, pending revenue, and lost sales with CSV export. | Medium |
| FR-18 | The administrator shall be able to create and manage promotional coupons with configurable discount type (percentage/fixed), usage limits, minimum order values, and expiration dates. | Medium |
| FR-19 | The administrator shall be able to configure delivery zones with region-specific shipping rates and estimated delivery timeframes. | Medium |
| FR-20 | The administrator shall be able to manage homepage banners and the announcement bar through a marketing interface. | Medium |
| FR-21 | The system shall support a refund request workflow where customers submit requests with proof images and administrators approve, reject, or process them. | Medium |
| FR-22 | The system shall allow verified purchasers to submit product reviews pending administrator approval. | Low |
| FR-23 | The administrator shall be able to manage supplier records including contact information and view products linked to each supplier. | Low |

**Table 3.3: Full-Dress Use Case: Voice Product Search**

| Element | Description |
|---------|-------------|
| Use Case | Voice Product Search |
| Actor | Customer |
| Precondition | Customer has granted microphone permission and is on any storefront page |
| Trigger | Customer presses the microphone button or has continuous listening mode active |
| Main Flow | 1. Customer speaks a shopping command. 2. Browser Speech API transcribes the audio to text. 3. The voice assistant sends the transcription to /api/ai/command. 4. Backend normalizes the text to correct transcription errors. 5. Semantic extractor identifies entities (brand, color, price, category). 6. Intent classifier determines the action type as SEARCH. 7. Action resolver builds the filter object. 8. API returns action, filters, and spoken reply. 9. Frontend applies filters and navigates to search results. 10. Voice assistant speaks the reply aloud. |
| Alternative Flows | 6a. If intent is NAVIGATE, return target URL; frontend navigates. 6b. If intent is ADD_TO_CART_SEARCH, search product catalog and return product data. 6c. If no matcher achieves sufficient confidence, default to product search. |
| Postcondition | Customer sees filtered product results or navigates to the requested page |
| Exception | If microphone permission is denied, display an error message prompting the user to enable microphone access in browser settings. |

### 3.6 Non-functional Requirements

**Table 3.4: Non-Functional Requirements**

| ID | Category | Requirement | Target Metric |
|----|----------|-------------|---------------|
| NFR-01 | Performance | API response time for cached endpoints | Under 200ms |
| NFR-02 | Performance | Frontend initial load time (Time to Interactive) | Under 3 seconds on 4G |
| NFR-03 | Performance | Voice command processing latency (text received to response returned) | Under 2 seconds |
| NFR-04 | Scalability | Concurrent user support without noticeable degradation | Minimum 50 users |
| NFR-05 | Security | Password hashing algorithm and work factor | bcrypt, salt rounds >= 10 |
| NFR-06 | Security | API endpoint access control | Ownership verification on user-specific data; role checks on admin functions |
| NFR-07 | Security | Session token mechanism | JWT with configurable expiration |
| NFR-08 | Usability | Responsive design breakpoints | Desktop (1200px+), Tablet (768-1199px), Mobile (320-767px) |
| NFR-09 | Reliability | Cart data persistence | Survive page refresh via localStorage |
| NFR-10 | Performance | Database query optimization | Use lean() for read-only queries |

### 3.7 Constraints and Assumptions

**Table 3.5: Constraints and Assumptions**

| Type | Description |
|------|-------------|
| Constraint | The platform runs as a web application requiring a modern browser with Web Speech API support for voice features. Chrome offers the best speech recognition quality. |
| Constraint | Payment is limited to Cash on Delivery. Online payment gateway integration is outside the current scope due to regulatory and integration complexity. |
| Constraint | The NLP model is pre-trained at server startup and does not adapt from user interactions during runtime. |
| Constraint | Voice recognition accuracy depends on microphone quality, ambient noise, speaker accent, and browser implementation of the Speech API. |
| Constraint | The project timeline is bounded by the academic semester, limiting the depth of testing and polish achievable. |
| Assumption | Users have internet connectivity sufficient for web browsing and real-time audio streaming to the Speech API. |
| Assumption | The administrator possesses basic computer literacy sufficient to manage products, process orders, and interpret financial reports through the dashboard. |
| Assumption | MongoDB Atlas cloud hosting provides adequate uptime, automatic failover, and backup without requiring manual database administration. |

### 3.8 Interface Requirements

The system interfaces with users through two primary interfaces: the customer storefront and the administrative dashboard. The customer storefront follows conventional e-commerce layout patterns with a persistent top navigation bar, product browsing grids, detail pages, cart management, and checkout flows. The voice assistant appears as a floating button cluster at the bottom-right corner of every page, accessible regardless of the current view.

The administrative dashboard uses a sidebar navigation layout with 14 menu sections. The sidebar is collapsible on desktop and transforms to a slide-out drawer on mobile devices. The content area adapts its presentation between table views for desktop screens and card-based layouts for mobile viewports.

External system interfaces include MongoDB Atlas (accessed through Mongoose ODM over TLS-encrypted connections), Cloudinary (for image upload and CDN delivery via their Node.js SDK), and Gmail SMTP (for transactional email delivery through Nodemailer). All frontend-to-backend communication occurs through RESTful HTTP endpoints using JSON payloads, with authentication carried in the HTTP Authorization header using the Bearer token scheme.

---

# CHAPTER 4

## SYSTEM MODELING AND DESIGN

### 4.1 System Architecture

The VocoMart architecture follows the three-tier pattern described in Section 3.3, with additional cross-cutting concerns for authentication, response caching, and real-time event broadcasting.

[**INSERT FIGURE 4.6**: Component and Deployment Architecture. Show two deployment nodes: (1) Client Browser containing React SPA components (Router, Pages, Components, Redux Store, Speech APIs), and (2) Server containing Express.js Application (Route Layer, Controller Layer, Middleware Stack, NLP Pipeline Module, Socket.IO Server). Connect the two nodes with HTTP/HTTPS and WebSocket protocols. From the Server node, draw connections to three external services: MongoDB Atlas (TCP/TLS), Cloudinary (HTTPS), and Gmail SMTP (TLS). Label each connection with the protocol used.]

The presentation layer is a React 19 single-page application built and optimized by Vite. Route-based code splitting through React.lazy ensures that only the code required for the current view is loaded, reducing the initial bundle from approximately 1.8MB to around 450KB. State management is divided between Redux Toolkit for global application state (the shopping cart) and React Context for localized UI state (cart drawer open/close).

The application layer runs as a Node.js process hosting both the Express.js HTTP server and the Socket.IO WebSocket server on a shared HTTP server instance. Incoming HTTP requests flow through a middleware chain: compression (gzip response encoding), CORS headers, JSON body parsing with size limits, optional response caching for public GET endpoints, and request timeout enforcement. Protected routes additionally pass through JWT token verification middleware and, for admin routes, role authorization middleware.

The NLP pipeline is structured as a separate module within the application layer, consisting of four files: the normalizer, the semantic extractor, the intent pipeline, and the NLP brain (which manages the Node-NLP engine). This modular structure allows each stage to be developed, tested, and modified independently.

The data layer consists of MongoDB Atlas (15 collections), Cloudinary (image CDN), and Gmail SMTP (transactional email). The choice to externalize image storage to Cloudinary rather than storing images in MongoDB or on the application server's filesystem ensures that images are served through a geographically distributed CDN, reducing latency for users in different regions of Pakistan.

### 4.2 Design Methodology

Development followed an iterative incremental approach divided into four major increments. The first increment (approximately four weeks) established the core e-commerce foundation: user authentication with registration and login, the product catalog with CRUD operations, the shopping cart, and the order processing pipeline. The second increment (approximately four weeks) focused on voice integration: implementing the speech recognition interface, building the NLP pipeline stages, training the intent classifier, and connecting voice actions to frontend navigation and cart operations. The third increment (approximately three weeks) built the administrative dashboard, creating management interfaces for all entity types and the financial reporting module. The fourth increment (approximately two weeks) addressed performance optimization, responsive design refinements, bug fixes discovered during testing, and the systematic testing process itself.

This iterative approach proved especially valuable for the voice module, where user testing after the second increment revealed transcription errors and command patterns that we could not have predicted through design analysis alone. The normalizer dictionary was expanded three times during the testing phase based on actual speech recognition failures observed with real users.

### 4.3 Use Case Diagram and Description

[**INSERT FIGURE 4.1**: Main Use Case Diagram. Draw two stick figures representing Customer (left side) and Administrator (right side). For the Customer, draw use case ellipses for: Browse Products, Search by Voice, Add to Cart, Manage Cart, Apply Coupon, Checkout, Track Order, Submit Review, Request Refund, Chat with Support, Manage Profile, Login/Register. For the Administrator, draw use case ellipses for: Manage Products, Manage Orders, Manage Customers, Manage Categories, Manage Coupons, Manage Suppliers, Configure Delivery Zones, Manage Marketing (Banners), Process Refunds, Moderate Reviews, View Financial Reports, Support Chat, Manage System. Draw <<include>> relationship arrows from Checkout to Login/Register, from Search by Voice to Process NLP Pipeline, and from Manage Orders to Send Email Notification.]

The Customer actor interacts with the system through the storefront interface, using either voice commands or traditional graphical interaction. Customer use cases range from browsing and searching for products to managing their cart, completing checkout, tracking orders after purchase, submitting product reviews, requesting refunds for unsatisfactory orders, and communicating with support through the real-time chat widget.

The Administrator actor accesses the system through the admin dashboard, managing every aspect of the store's operations. Administrative use cases encompass the complete product lifecycle (creation, editing, activation/deactivation, deletion), order management (status updates, shipment tracking, cancellation), customer account management, promotional campaign management (coupons, banners, announcements), supply chain management (supplier records, delivery zones), financial analysis (profit/loss reports, CSV exports), quality management (review moderation, refund processing), and customer communication (support chat inbox).

### 4.4 Class, Sequence, and Activity Diagrams

[**INSERT FIGURE 4.2**: Activity Diagram for Voice Command Processing. Start with a filled circle (Start). Flow to "User Clicks Mic Button" (action), then "Browser Records Audio" (action), then "Web Speech API Transcribes Audio" (action), then "Send Transcription to Backend /api/ai/command" (action). Then show a sequence of processing actions: "Normalize Text (Fix STT Errors)" -> "Extract Semantic Entities (brand, color, price, category)" -> "Run Intent Pipeline". After the pipeline, place a diamond decision node "Intent Matched?" with two branches. The "Yes" branch goes to another decision diamond "Action Type?" with five branches: NAVIGATE leads to "Navigate to Target Page", SEARCH leads to "Display Filtered Results", ADD_TO_CART leads to "Search Product and Add to Cart", OPEN_CHAT leads to "Open Chat Widget", LOGOUT leads to "Clear Session and Redirect". The "No" branch from "Intent Matched?" goes to "Default to Product Search". All terminal action branches converge to "Speak Response via TTS" -> filled circle with border (End).]

[**INSERT FIGURE 4.3**: Sequence Diagram for Order Placement. Draw vertical lifeline bars for: Customer, React Frontend, Express API Server, Auth Middleware, Order Controller, Product Model, Order Model, OrderItem Model, Cart Model, Socket.IO, Email Service. Show the following message sequence: Customer sends "Click Place Order" to React Frontend. Frontend sends "POST /api/orders (JWT + order data)" to API Server. API Server sends "Verify JWT Token" to Auth Middleware. Auth Middleware returns "User Authenticated" to API Server. API Server forwards to Order Controller. Order Controller sends "findOne(user)" to Cart Model, receiving cart items back. Order Controller sends "findById(productId)" to Product Model for each item (loop), receiving stock confirmation. Order Controller sends "save() with decremented stock" to Product Model. Order Controller sends "create(order data)" to Order Model, receiving order document. Order Controller sends "insertMany(item snapshots)" to OrderItem Model. Order Controller sends "deleteOne(user cart)" to Cart Model. Order Controller sends "emit('new_order_alert')" to Socket.IO. Order Controller sends "sendEmail(confirmation)" to Email Service. Order Controller returns "201 Created + order" to API Server. API Server returns response to Frontend. Frontend displays "Order Confirmation" to Customer.]

[**INSERT FIGURE 4.5**: NLP Pipeline Flow Diagram. Show a horizontal flow starting with "Raw Voice Text" entering "Stage 1: Normalizer" (which has annotations showing example corrections like "card -> cart", "admission -> admin"). The output "Normalized Text" enters "Stage 2: Semantic Extractor" (annotated with entities: brand, color, price range, category, gender, occasion). The output "Text + Entities" enters "Stage 3: Intent Pipeline" which contains a vertical stack of matchers: "1. Exact Navigation Matcher (regex)" -> "2. Admin Navigation Matcher (regex)" -> "3. Cart Action Matcher (regex)" -> "4. NLP Engine Matcher (Node-NLP, score > 0.75)" -> "5. Product Search Matcher (catch-all)". Each matcher has a conditional arrow labeled "Match found?" to a "Return Result" box. The final "Return Result" feeds into "Stage 4: Action Resolver" which produces the "Final Response (action, path, reply)" output.]

### 4.5 Database Design

The MongoDB database consists of 15 collections organized around the core entities of the e-commerce domain. The design philosophy balances two competing concerns: embedding related data within parent documents for read performance, and referencing separate documents for data integrity and independent query capability.

[**INSERT FIGURE 4.4**: Entity-Relationship Diagram. Draw entity boxes for: User, Product, Category, Supplier, Order, OrderItem, Cart (with embedded CartItems), Coupon, Review, ChatMessage, Banner, Announcement, DeliveryZone, DeliveryRate, Refund, RefundPolicy, ProductVariant, VoiceRule. Show the following relationships with cardinality notation: User (1) creates (M) Orders; Order (1) contains (M) OrderItems; OrderItem (M) references (1) Product; Product (M) belongs to (1) Category; Product (M) sourced from (0..1) Supplier; User (1) owns (0..1) Cart; User (1) writes (M) Reviews; Review (M) about (1) Product; User (1) sends (M) ChatMessages; Order (1) may have (0..1) Refund; Refund (M) filed by (1) User; Order (0..1) applies (0..1) Coupon. Show key attributes inside each entity box.]

Embedding is used for product variants, reviews, and specifications within the Product document, since these sub-documents are always accessed together with their parent product and are not independently queried across the collection. Cart items are similarly embedded within the Cart document because the cart is always loaded as a unit.

Referencing is used for relationships between independent entities. Orders reference Users and Coupons through ObjectId fields because these entities have separate lifecycles and are queried independently. OrderItems reference both their parent Order and the source Product, enabling the crucial pattern of price snapshot isolation: the `priceAtPurchase` field in OrderItem preserves the product price at the time of purchase, ensuring that subsequent price changes do not retroactively alter historical order records. This design decision is essential for accurate financial reporting.

**Table 4.1: MongoDB Collection Schema Summary**

| Collection | Key Fields | Relationships |
|-----------|-----------|---------------|
| Users | name, email, password (hashed), phone, isAdmin, isVerified, isBlocked | Referenced by Orders, Cart, Reviews, ChatMessages, Refunds |
| Products | name, price, cost_price, image, images[], brand, countInStock, colors[], sizes[], variants[], reviews[], specifications[] | Belongs to Category, sourced from Supplier, referenced by OrderItems |
| Categories | name, slug, image, voice_alias, subcategories[], isActive | Referenced by Products |
| Suppliers | name, contact_person, phone, email, address, brand_name | Referenced by Products |
| Orders | user, totalPrice, itemsPrice, shippingPrice, discountAmount, shippingAddress{}, status, isPaid, isDelivered, statusHistory[] | Belongs to User, references Coupon, has many OrderItems |
| OrderItems | order, product, name, qty, color, size, priceAtPurchase | Belongs to Order, references Product |
| Carts | user (unique), cartItems[{product, name, image, color, size, qty}] | Belongs to User, items reference Products |
| Coupons | code (unique), type (percent/fixed), value, minOrderValue, usageLimit, usedCount, expiresAt | Referenced by Orders |
| Reviews | product, user, rating, title, body, isApproved, isVerifiedPurchase | Belongs to Product and User |
| ChatMessages | sender, receiver, message, room, isRead | References Users |
| Banners | imageUrl, title, subtitle, ctaText, ctaLink, displayOrder | Standalone |
| Announcements | text, link, isActive | Standalone |
| DeliveryZones | zoneName, cities[], baseRate, perKgRate, estimatedDays | Standalone |
| DeliveryRates | region, baseCharge, freeShippingThreshold, isActive | Standalone |
| Refunds | order, customer, reason, proofImages[], requestedMethod, status, adminNote | References Order and User |

### 4.6 User Interface Design

The customer-facing interface follows a clean design language anchored by Pakistan Green (#0F5132) and Amber Gold (#D97706) as primary accent colors against a light Slate background (#F8FAFC). The design aims for visual clarity and minimal cognitive load, which aligns with the project's goal of accessibility for users with varying levels of digital experience.

[**INSERT FIGURE 4.7**: User Interface Wireframes. Include simple wireframe-style layouts (not screenshots) for: (a) Homepage layout showing hero banner area, category strip, product grid with 3-4 columns, and voice assistant button position at bottom-right. (b) Product detail layout showing two-column design with image gallery on left and purchase options (variants, quantity, buttons) on right. (c) Admin dashboard layout showing sidebar navigation on left (280px width) and main content area on right with top bar containing notifications and user menu.]

The voice assistant presents as a floating button cluster anchored to the bottom-right corner of the viewport, always visible and accessible. The cluster consists of three stacked circular buttons: the main microphone button (largest, with a green-to-amber gradient), a continuous listening mode toggle, and a language selector. When activated, a speech bubble appears above the cluster displaying the transcribed text and the assistant's response before speaking it aloud.

The administrative dashboard employs a sidebar navigation pattern with 14 menu items organized by functional area. On desktop viewports, the sidebar can be collapsed to an icon-only mode to maximize the content working area. On mobile devices, the sidebar transforms into a slide-out drawer triggered by a hamburger menu button. The product management section uses a full table layout on desktop screens but switches to a card-based layout on mobile, ensuring that all product information and action buttons remain accessible on smaller screens.

---

# CHAPTER 5

## SYSTEM IMPLEMENTATION AND TESTING

### 5.1 Implementation Environment

**Table 5.1: Implementation Environment Specifications**

| Component | Specification |
|-----------|--------------|
| Development OS | Windows 10 Pro (64-bit) |
| Processor | Intel Core i5, 16GB RAM |
| Code Editor | Visual Studio Code 1.90+ |
| Node.js Version | v20.x LTS |
| Package Manager | npm v10.x |
| Database Service | MongoDB Atlas (M0 Free Tier, Shared Cluster) |
| Image CDN | Cloudinary (Free Tier, 25GB storage) |
| Email Service | Gmail SMTP with App Password |
| Frontend Build Tool | Vite 7.2.4 |
| Backend Framework | Express.js 5.1.0 |
| Frontend Framework | React 19.2.0 |
| Version Control | Git 2.44+ with GitHub hosting |
| API Testing Tool | Postman Desktop, Chrome DevTools |
| Browser Testing | Google Chrome 125+, Microsoft Edge 125+ |

### 5.2 Coding and Integration

The development process followed the four-increment plan described in Section 4.2. The backend and frontend were developed as independent applications within a monorepo structure, communicating exclusively through the REST API and WebSocket protocols. This architectural separation allowed both team members to work in parallel: one focusing on backend controllers and database interactions while the other implemented frontend components and styling.

The backend codebase is organized into clearly separated directories: models (15 Mongoose schema definitions), controllers (13 business logic modules), routes (15 URL mapping modules), middleware (authentication and performance modules), ai (4 NLP pipeline modules), config (database connection), and utils (email utility). Each route module maps URL patterns and HTTP methods to controller functions, with middleware chains handling cross-cutting concerns. For example, a protected admin endpoint flows through the following middleware chain: compression -> CORS -> JSON parsing -> JWT verification (protect) -> role check (admin) -> controller function.

The frontend is organized into pages (11 customer-facing route components and 13 admin route components), components (8 shared UI components including the voice assistant, chat widget, cart drawer, and navigation bar), styles (Styled Components definition files), redux (cart state management), and context providers. All route components are loaded through React.lazy, meaning the browser only downloads the JavaScript for a page when the user actually navigates to it.

Integration between frontend and backend was managed through a single environment variable (VITE_BACKEND_URL) that configures the API base URL. During development, the React development server (port 5173) proxied API requests to the Express server (port 5000). For production builds, the compiled React assets can be served from any static hosting service, pointing to the production API URL.

### 5.3 Module-wise Implementation

#### 5.3.1 Authentication Module

User authentication employs JSON Web Tokens for stateless session management. Upon successful login with valid email and password credentials, the backend generates a JWT containing the user's database ID, signs it using a server-side secret stored in environment variables, and returns it alongside the user's profile data. The frontend stores this token and user information in localStorage and includes the token in the Authorization header of subsequent API requests.

Password security uses bcryptjs with a configurable salt factor (set to 10 in our implementation, meaning each password hash requires approximately 100 milliseconds to compute). This intentional computational cost makes brute-force password attacks impractical. During login, the submitted password is compared against the stored hash using bcrypt's timing-safe comparison function, which prevents timing-based side-channel attacks.

The password reset flow generates a cryptographically random 20-byte token using Node.js's built-in crypto module, hashes it with SHA-256 before storing it in the user's database record alongside a 10-minute expiration timestamp, and emails the unhashed token to the user within a reset URL. When the user follows the link, the backend hashes the received token and compares it against the stored hash to verify authenticity. This dual-hash approach ensures that even if the database is compromised, the reset tokens cannot be used without interception of the original email.

Email verification follows an analogous pattern: upon registration, a verification token is generated, emailed to the new user, and stored (hashed) in the database. The user's isVerified flag is only set to true after they visit the verification URL.

#### 5.3.2 Product Management Module

Products represent the central entity of the platform, with a schema designed to accommodate the diversity of physical goods. Each product record includes core identification fields (name, brand, SKU), pricing fields (selling price, cost price for profit tracking, original price for discount display), inventory fields (stock count, low stock threshold), categorization fields (category reference, subcategory string, tags), media fields (primary image URL, additional images array), and variant data (colors array, sizes array, structured variants with per-variant pricing and stock).

Image uploads flow through Multer middleware, which handles multipart form data parsing and size validation, then through the Cloudinary SDK, which uploads the image to Cloudinary's servers and returns a CDN-hosted URL. This URL is stored in the product's image field. The upload route supports both single image uploads (for the primary product image) and batch uploads (for additional gallery images).

The public product listing endpoint supports multi-criteria filtering through query parameters: category ID, brand name, keyword search, price range, featured flag, and stock availability. Keyword search operates by splitting the query into individual words and constructing a MongoDB query that requires each word to match in at least one of the product's name, description, or voice_keywords fields. Results are paginated with configurable page size (defaulting to 50 products per page) and sorted by creation date descending. All listing queries use Mongoose's lean() method, which returns plain JavaScript objects instead of full Mongoose documents, reducing memory allocation and response serialization time by approximately 30 percent in our benchmarks.

#### 5.3.3 Voice Commerce Module

The voice commerce module spans both the frontend and backend, coordinating browser-native speech APIs with our custom NLP pipeline. The complete flow from user speech to system action involves the following steps.

On the frontend, the VoiceAssistant component initializes an instance of the browser's SpeechRecognition interface, configured for the currently selected language. When the user clicks the microphone button (or has continuous listening mode active), recognition begins capturing audio from the device microphone. Upon receiving a complete utterance, the onresult event fires with the transcribed text. The component sends this transcription as a POST request to the backend's /api/ai/command endpoint, along with the selected language code and (if available) the user's JWT token for authenticated features like order tracking.

On the backend, the voice command controller orchestrates the four pipeline stages. First, the normalizer applies phrase-level regex corrections (such as converting "check out" to "checkout" or "go to admission" to "go to admin") followed by word-level dictionary substitutions (such as correcting "card" to "cart" or "leptop" to "laptop"). The normalizer also handles Urdu-English transliterations, converting common shopping phrases like "chahiye" to "i want" and "dikhao" to "show me."

Second, the semantic extractor analyzes the normalized text to identify shopping-relevant entities. Price extraction uses regex patterns that detect numeric values adjacent to currency indicators (PKR, rupees, rs, hazar, lakh) and range keywords (under, above, between). Color extraction matches against a predefined palette of 14 colors. Brand matching compares extracted words against both a static list of well-known brands and the dynamically loaded product catalog's brand values. Category inference maps product-type keywords to their parent categories using the voice_alias field defined on each category document.

Third, the intent pipeline runs a prioritized sequence of matchers. The exact navigation matcher uses regex patterns to identify high-confidence commands such as "go to cart," "checkout," "open profile," and "fill address." The admin navigation matcher handles dashboard-specific commands like "manage orders," "show customers," and "open marketing." The cart action matcher identifies add-to-cart requests using patterns like "add [product name] to cart." The NLP matcher passes the text through the trained Node-NLP engine, accepting classifications only when the confidence score exceeds 0.75. Finally, the product search matcher serves as the guaranteed fallback, constructing a search query from whatever entities the semantic extractor identified.

Fourth, the action resolver converts the pipeline's output into the final API response. For order status queries, it fetches the user's most recent order from the database. For add-to-cart-by-name commands, it searches the product catalog for the best-matching item. For navigation and search commands, it constructs the response object with the appropriate action type, target URL, and human-readable reply text.

Back on the frontend, the voice assistant component processes the API response. For NAVIGATE actions, it calls React Router's navigate function to change the current page. For SEARCH actions, it constructs query parameters and navigates to the home page with search filters applied. For ADD_TO_CART actions, it dispatches a Redux action to add the returned product to the cart. For OPEN_CHAT actions, it programmatically clicks the chat widget's toggle button. For all action types, it speaks the reply text aloud using the browser's SpeechSynthesis API, providing audible confirmation that the command was understood and executed.

#### 5.3.4 Real-Time Chat Module

The chat system uses Socket.IO to establish persistent bidirectional connections between the browser and the server. When a customer opens the chat widget, the frontend creates a Socket.IO connection and emits a join_room event with a room identifier formatted as "support_{userId}". The server-side Socket.IO handler adds the socket to the specified room, enabling targeted message delivery. Administrators join the "admin_alerts" room upon loading the admin dashboard, enabling them to receive notifications from any customer conversation.

When either party sends a message, the client emits a send_message event containing the sender ID, receiver ID, message text, and room identifier. The server-side handler persists the message to the ChatMessage collection, populates the sender's name and email fields through Mongoose's populate method, and broadcasts the enriched message to all sockets in the room via a receive_message event. If the message is from a customer (receiver is null, indicating it's addressed to support), the server also emits a new_support_message event to the admin_alerts room, triggering a notification in the admin dashboard's header.

#### 5.3.5 Order Processing Module

Order creation follows a carefully sequenced process that prioritizes data integrity and operational correctness. The sequence begins by retrieving the user's server-side cart from the database. For each item in the cart, the system verifies that the corresponding product exists and has sufficient stock to fulfill the requested quantity. If any item fails this check, the entire order is rejected with a descriptive error message. This all-or-nothing approach prevents partial order creation, which would leave the system in an inconsistent state.

Once stock is verified, the system freezes each product's current price by recording it in the OrderItem's priceAtPurchase field. This snapshot ensures that the order's financial records are independent of any future product price changes, which is essential for accurate revenue tracking and dispute resolution. Stock is then deducted from each product's countInStock field.

The Order document is created with calculated totals: items price (sum of price times quantity for each item), shipping price (determined by delivery zone configuration), discount amount (from any applied coupon), and the final total. OrderItem documents are created in a batch insert operation. The user's cart is then cleared from the database.

Two asynchronous operations follow order creation: a Socket.IO event is emitted to the admin_alerts room, notifying connected administrators of the new order with the order ID, total price, and customer name; and a confirmation email is sent to the customer containing the order details and a tracking link. Both operations are wrapped in try-catch blocks so that failures in notification or email delivery do not prevent the order from being successfully created and confirmed to the customer.

### 5.4 Testing Objectives and Techniques

The testing phase pursued five objectives: verify that all functional requirements specified in Table 3.2 are correctly implemented, validate the voice recognition pipeline's accuracy across different language inputs and command types, ensure that error conditions are handled gracefully without exposing sensitive system information, confirm that security controls prevent unauthorized access to protected resources, and assess the platform's response time performance under expected usage conditions.

Four testing techniques were employed. Functional testing of API endpoints was conducted using Postman, with test collections organized by route module. Each endpoint was tested with valid inputs, boundary conditions, and invalid inputs to verify both successful operations and proper error responses. User acceptance testing involved eight volunteer testers who each executed a predefined set of 20 voice commands spanning navigation, product search, cart operations, and admin functions. Half of the testers were instructed to use English exclusively, while the other half were encouraged to use their natural Urdu-English speaking patterns. Security testing focused on attempting to access protected endpoints without authentication, accessing other users' data with a valid token, and performing admin operations with a non-admin token. Performance testing measured response times for representative API endpoints using Chrome DevTools Network panel, with each measurement repeated across 100 requests to calculate average and 95th percentile values.

### 5.5 Test Cases and Results

**Table 5.2: Test Cases and Results**

| ID | Description | Input | Expected | Actual | Status |
|----|-------------|-------|----------|--------|--------|
| TC-01 | Register with valid data | Name, email, password | Account created, verification email sent | Account created, email sent | Pass |
| TC-02 | Login with correct credentials | Valid email + password | JWT token returned | Token returned | Pass |
| TC-03 | Login with wrong password | Valid email, wrong password | 401 error | 401 error | Pass |
| TC-04 | Access admin endpoint as customer | Customer JWT | 401 "Not authorized as admin" | 401 returned | Pass |
| TC-05 | Access other user's order | User A token, User B order ID | 403 Forbidden | 403 returned | Pass |
| TC-06 | Voice: "go to cart" | Spoken English | Navigate to /cart | Navigated | Pass |
| TC-07 | Voice: "show me red shoes" | Spoken English | Search with color: red | Results filtered | Pass |
| TC-08 | Voice: "proceed to checkout" | Spoken English | Navigate to /checkout | Navigated | Pass |
| TC-09 | Voice: "mujhe laptop dikhao" | Urdu-English mix | Search for laptops | Correctly searched | Pass |
| TC-10 | Voice: "sasta phone chahiye" | Urdu-English mix | Budget phone search | Budget filter applied | Pass |
| TC-11 | Voice: "go to admin panel" | Admin user, spoken | Navigate to /admin/dashboard | Navigated | Pass |
| TC-12 | Voice: "show me customers" | Admin user, spoken | Navigate to /admin/customers | Navigated | Pass |
| TC-13 | Add product to cart with variant | Product + color + size | Item added with variant data | Added correctly | Pass |
| TC-14 | Apply valid coupon code | Active, unused coupon | Discount applied | Discount shown | Pass |
| TC-15 | Apply expired coupon | Expired coupon code | Error message | Error displayed | Pass |
| TC-16 | Place order: insufficient stock | Qty exceeds available | Error: "Insufficient stock" | Error shown | Pass |
| TC-17 | Place order: valid cart | Cart with available items | Order created, stock deducted, cart cleared | All operations completed | Pass |
| TC-18 | Track order with valid ID | Order ID in URL | Tracking timeline displayed | Timeline shown | Pass |
| TC-19 | Real-time chat message | Customer sends message | Message appears in admin inbox | Appeared instantly | Pass |
| TC-20 | Admin: create banner | Title + image URL | Banner saved, appears on homepage | Banner displayed | Pass |

### 5.6 System Evaluation and Validation

**Voice Recognition Accuracy Assessment:**

The voice recognition pipeline was evaluated by having 8 volunteer testers issue a predefined set of 20 commands each, yielding 160 total command instances. Commands were divided into four categories: simple navigation (5 commands per user, e.g., "go to cart," "open admin panel"), product search with attributes (5 commands, e.g., "show me red shoes under 3000"), mixed Urdu-English commands (5 commands, e.g., "mujhe sasta laptop chahiye"), and admin-specific operations (5 commands, e.g., "show customers," "add new product").

**Table 5.3: Voice Recognition Accuracy Results**

| Command Category | Total Commands | Correctly Executed | Accuracy |
|-----------------|---------------|-------------------|----------|
| Simple Navigation (English) | 40 | 36 | 90% |
| Product Search (English) | 40 | 31 | 78% |
| Mixed Urdu-English | 40 | 29 | 72% |
| Admin Operations | 40 | 35 | 88% |
| **Overall** | **160** | **131** | **82%** |

Failure analysis revealed three primary causes. Incorrect transcription by the Web Speech API accounted for approximately 60 percent of all failures, where the browser produced text significantly different from what the user actually said. Unrecognized domain vocabulary (brand names, product terms not in the normalizer dictionary) caused approximately 25 percent of failures. Incorrect intent classification by the NLP engine was responsible for the remaining 15 percent.

The highest accuracy was achieved for simple navigation commands (90 percent), which benefit from short, specific keyword patterns that are resilient to minor transcription variations. The lowest accuracy was in mixed Urdu-English commands (72 percent), where the Web Speech API's English-language model frequently misinterprets Urdu words. Despite falling short of the 90 percent accuracy target stated in our original proposal, the 82 percent overall accuracy is comparable to reported accuracy rates for browser-based speech recognition in similar academic prototypes.

**Performance Metrics:**

Average API response times measured across 100 sequential requests per endpoint:

| Endpoint | Average Response Time | 95th Percentile |
|----------|---------------------|-----------------|
| GET /api/categories (cached) | 45ms | 78ms |
| GET /api/products (cached, page 1) | 85ms | 142ms |
| GET /api/products/:id | 120ms | 198ms |
| POST /api/ai/command (voice processing) | 180ms | 310ms |
| POST /api/orders (order creation) | 340ms | 520ms |
| GET /api/marketing/banners (cached) | 38ms | 65ms |

All cached endpoints comfortably met the NFR-01 target of under 200ms. The voice command processing endpoint averaged 180ms, well within the 2-second target specified in NFR-03. Order creation, the most complex operation involving multiple database reads, writes, and external service calls (Socket.IO emission and email sending), averaged 340ms.

Frontend performance was measured using Chrome DevTools' Lighthouse audit tool on a simulated "Fast 4G" connection:

| Metric | Value | Target |
|--------|-------|--------|
| Time to Interactive | 2.8 seconds | Under 3 seconds (NFR-02) |
| First Contentful Paint | 1.2 seconds | - |
| Initial JS Bundle | ~450KB (after code splitting) | - |
| Full Bundle (all chunks) | ~1.8MB | - |

The code splitting strategy reduced the initial JavaScript payload by approximately 75 percent compared to a monolithic bundle, from 1.8MB to roughly 450KB. This reduction was achieved by lazy-loading all route components and splitting vendor libraries (React, Redux, Three.js, Recharts, Framer Motion) into separate chunks that are loaded only when needed.

---

# CHAPTER 6

## RESULTS, DISCUSSION, AND CONCLUSION

### 6.1 Results and Output Screens

The completed VocoMart platform delivers a functional voice-enabled e-commerce experience across both customer and administrator interfaces. This section presents the key output screens demonstrating the implemented features.

[**INSERT FIGURE 6.1**: Screenshot of the Homepage showing the hero banner slider with promotional content, category navigation strip below it, flash sale section with countdown timer, and the product grid displaying products with images, prices, ratings, and "Add to Cart" buttons. The voice assistant button cluster should be visible at the bottom-right corner.]

[**INSERT FIGURE 6.2**: Screenshot of the Product Detail page showing the image gallery with thumbnail strip, variant selector (color swatches and size pills), quantity stepper, "Add to Cart" and "Buy Now" action buttons, and the tabbed information panel showing the Description tab content. The seller card and delivery information should be visible below the action buttons.]

[**INSERT FIGURE 6.3**: Screenshot of the Voice Assistant in active state showing the microphone button glowing red (listening mode), the transcript bubble displaying a recognized command (e.g., "show me red sneakers under 5000"), the processing indicator, and the response text. The continuous listening mode indicator and language selector should be visible.]

[**INSERT FIGURE 6.4**: Screenshot of the Shopping Cart page showing the item list with product thumbnails (clickable to product detail), quantity steppers, variant labels (color/size), individual and total prices, the coupon code input area with an applied discount, shipping calculation, and the grand total with "Proceed to Checkout" button.]

[**INSERT FIGURE 6.5**: Screenshot of the Admin Dashboard showing the sidebar navigation with all 14 menu sections (Dashboard, Products, Orders, Customers, Profit & Loss, Reviews, Coupons, Categories, Suppliers, Delivery, Marketing, Refunds, Support), the top header bar with notification bell (showing badge count), user avatar with dropdown, and the main content area displaying dashboard widgets or statistics.]

[**INSERT FIGURE 6.6**: Screenshot of the Admin Products page viewed on a mobile device (use Chrome DevTools device emulation or actual mobile screenshot) showing the responsive card layout. Each product card should display the product image, name, category, price, stock level with low-stock indicator, active/inactive status badge, and Edit/Toggle/Delete action buttons arranged in a mobile-friendly layout.]

[**INSERT FIGURE 6.7**: Screenshot of the Admin Marketing page, specifically the "Promotional Banners" tab, showing existing banner cards with their slide images, titles, subtitles, links, display order, and delete buttons. If possible, also show the "Add Slide Banner" modal form with fields for title, subtitle, image URL, CTA text, CTA link, and display order.]

[**INSERT FIGURE 6.8**: Screenshot of the admin header's notification dropdown, showing at least one notification entry (e.g., "New Order Received" with order ID, customer name, amount, and timestamp). This demonstrates the real-time notification system powered by Socket.IO.]

### 6.2 Discussion and Analysis

The development and testing of VocoMart yielded several insights about the practical challenges of building voice-enabled e-commerce systems.

The normalizer proved to be the single most impactful component of the NLP pipeline. During our initial testing phase without the normalizer, voice command accuracy hovered around 55 percent, far below usable levels. After implementing word-level and phrase-level corrections for the most common speech-to-text errors, accuracy jumped to approximately 82 percent. This 27-percentage-point improvement from a relatively simple dictionary-based module suggests that for domain-specific voice applications, investing in predictable error correction is substantially more cost-effective than improving the underlying language model.

The priority-ordered matcher pipeline architecture, where fast regex matchers handle high-confidence commands before the slower NLP engine is consulted, proved both performant and maintainable. Adding support for a new voice command typically requires adding a single regex pattern to the appropriate matcher, rather than retraining the NLP model. This architectural decision kept the system extensible throughout the development process and allowed us to rapidly incorporate new commands based on testing feedback.

Mixed-language support remains the most challenging aspect of the voice system. While our normalization approach handles the most frequent Urdu shopping phrases, it is fundamentally limited to the phrases explicitly included in the normalizer dictionary. Users who spoke naturally in extended Urdu or used less common expressions encountered lower accuracy rates. A more comprehensive solution would require either a bilingual NLP model trained on Urdu-English code-switched data or a translation stage that converts Urdu input to English before processing.

**Table 6.1: Objectives vs Achieved Outcomes**

| Objective | Status | Evidence |
|-----------|--------|----------|
| Voice-based product search with filters | Achieved | TC-07, TC-09: Searches with category, color, brand, price filters work correctly |
| Voice-based cart and checkout | Achieved | TC-06, TC-08: "go to cart" and "proceed to checkout" navigate correctly |
| Real-time voice feedback | Achieved | TTS responses work in English, Urdu, Hindi |
| Multilingual support (EN, UR, HI) | Partially achieved | English: 90% navigation accuracy; Urdu-English mix: 72% accuracy |
| Admin dashboard with financial reporting | Achieved | Profit/loss module, CSV export, order management functional |
| JWT security and RBAC | Achieved | TC-03, TC-04, TC-05: Unauthorized access properly denied |
| Real-time chat support | Achieved | TC-19: Messages delivered instantly via Socket.IO |
| Performance optimization | Achieved | 2.8s load time, sub-200ms cached API responses |

### 6.3 Comparison with Existing Systems

Relative to the platforms analyzed in Chapter 2, VocoMart demonstrates clear advantages in three areas. It offers the most complete voice-to-purchase workflow, covering product search, cart management, checkout initiation, and order tracking through voice, all within a standard web browser. Its Urdu-English support, while limited in vocabulary scope, provides functionality that no commercial platform currently offers. And its integrated business management tools (profit tracking, supplier management, delivery configuration, marketing management) are bundled into the platform at no additional cost, eliminating the need for separate software subscriptions.

VocoMart also has limitations when compared to established platforms. It lacks the massive product catalog and seller ecosystem of marketplaces like Daraz. Its payment options are limited to Cash on Delivery, while Daraz and Shopify stores support multiple online payment methods. Its NLP capabilities, while functional for structured shopping commands, cannot match the general conversational ability of commercial assistants like Google Assistant.

### 6.4 Limitations

The following limitations of the current implementation are acknowledged.

Payment processing is restricted to Cash on Delivery. Integration with Pakistani payment gateways such as JazzCash and Easypaisa was outside the project scope but would be necessary for production deployment. The absence of online payment limits the platform's appeal to customers who prefer prepaid transactions.

Voice recognition accuracy is constrained by the browser's Web Speech API implementation, which varies in quality across browsers and is sensitive to ambient noise, microphone quality, and speaker accent. Chrome provides the best recognition accuracy among browsers tested, but even Chrome's performance degrades noticeably in noisy environments. A server-side speech recognition service would likely improve accuracy but would introduce per-request API costs and additional latency.

The NLP model is static after training. Commands that fail to be understood are logged in the server console but are not used to improve the normalizer dictionary or retrain the NLP classifier. This means the system's accuracy does not improve with usage, unlike commercial voice assistants that benefit from continuous learning across millions of interactions.

Scalability has been verified only for single-digit to low-double-digit concurrent users. The in-memory response cache and single-process Node.js server would need to be replaced with a distributed caching solution (such as Redis) and a process management tool (such as PM2 with cluster mode) to handle higher concurrent loads.

Accessibility compliance beyond voice interaction has not been systematically addressed. WCAG 2.1 compliance for keyboard navigation, screen reader support, and color contrast ratios would require additional development effort.

### 6.5 Future Enhancements

Based on the development experience, testing results, and identified limitations, the following enhancements are proposed for future development iterations.

Online payment integration with JazzCash, Easypaisa, and credit/debit card processing through a Pakistani payment gateway provider would be the highest-priority enhancement, as it directly addresses the most significant functional limitation. The backend's order processing architecture already accommodates multiple payment methods through its paymentMethod field; the primary work would involve implementing the payment gateway's API integration and the corresponding frontend payment form.

A React Native mobile application that shares the existing Redux state management logic and API integration code would extend the platform's reach to users who prefer native mobile experiences over web browsers. The voice interaction module could transition from the Web Speech API to React Native's speech recognition libraries, potentially improving accuracy on mobile devices.

An adaptive NLP training pipeline that periodically analyzes server logs to identify frequently unrecognized commands and automatically expands the normalizer dictionary would improve voice accuracy over time without requiring manual intervention. Commands that result in the fallback search matcher being triggered (indicating that no higher-priority matcher could handle them) would be prime candidates for analysis.

A product recommendation engine that suggests relevant items based on the current user's browsing history, cart contents, and the purchase patterns of similar users would add value to both the browsing and checkout experience. Collaborative filtering approaches used by established e-commerce platforms would be a reasonable starting point.

### 6.6 Conclusion

This project successfully designed, implemented, and tested VocoMart, a voice-enabled e-commerce platform that addresses the identified gaps in existing solutions for the Pakistani market. The platform demonstrates that voice commerce covering the complete purchase lifecycle, from product search through order placement, is technically achievable using currently available web technologies without requiring proprietary hardware, expensive cloud AI services, or specialized infrastructure.

The central technical contribution is the four-stage NLP pipeline that converts spoken shopping commands into system actions through normalization, semantic extraction, intent classification, and action resolution. This pipeline's hybrid architecture, combining fast regex-based matching for structured commands with statistical NLP classification for ambiguous inputs, provides both the speed needed for conversational interaction and the flexibility needed to handle varied phrasings of the same intent.

Voice command accuracy reached 82 percent overall and 90 percent for simple navigation commands during user acceptance testing with eight volunteers. While the 72 percent accuracy on mixed Urdu-English commands indicates room for improvement, it represents a functional baseline that demonstrates the viability of the approach and the value of the normalization strategy for handling code-switched input.

Beyond voice interaction, VocoMart delivers a comprehensive e-commerce platform with administrative tools that address the practical needs of small Pakistani businesses: supplier management, cost-based profit tracking, delivery zone configuration, promotional campaign management, and financial reporting with export capabilities. By bundling these tools into the platform rather than requiring separate software, VocoMart reduces the operational complexity and cost of establishing an online retail presence.

The project provided both team members with substantial learning in full-stack development, covering database schema design with MongoDB, REST API development with Express.js, real-time communication with Socket.IO, NLP pipeline construction, state management with Redux, responsive UI design with React and Tailwind CSS, and performance optimization across both client and server. The iterative development methodology proved critical for the voice module, where real-world testing consistently revealed patterns and errors that could not have been anticipated through design analysis or theoretical reasoning.

We believe VocoMart represents a meaningful step toward making e-commerce more accessible and inclusive for Pakistan's diverse population. While the current implementation has limitations that would need to be addressed before commercial deployment, it establishes a solid architectural foundation and demonstrates through working software that voice-first shopping is both technically achievable and practically valuable within the constraints of standard web technologies.

---

## References

[1] W3C Web Accessibility Initiative. "Web Content Accessibility Guidelines (WCAG) 2.1." W3C Recommendation, 2018. Available: https://www.w3.org/TR/WCAG21/

[2] Baymard Institute. "Cart Abandonment Rate Statistics." Baymard Institute Research, 2023. Available: https://baymard.com/lists/cart-abandonment-rate

[3] Pakistan Telecommunication Authority. "Annual Report 2023." Islamabad, Pakistan, 2023.

[4] Juniper Research. "Voice Commerce: Market Forecasts, Key Opportunities & Competitive Landscape 2023-2028." Hampshire, UK, 2023.

[5] World Health Organization. "Disability and Health Fact Sheet." Geneva, Switzerland, 2023.

[6] M. B. Hoy. "Alexa, Siri, Cortana, and More: An Introduction to Voice Assistants." Medical Reference Services Quarterly, vol. 37, no. 1, pp. 81-88, 2018.

[7] V. Kepuska and G. Bohouta. "Next-Generation of Virtual Personal Assistants (Microsoft Cortana, Apple Siri, Amazon Alexa, and Google Home)." IEEE 8th Annual Computing and Communication Workshop and Conference (CCWC), pp. 99-103, 2018.

[8] A. Mari. "Voice Commerce: Understanding Shopping-Related Voice Assistants and Their Effect on Brands." IMMAA Annual Conference, 2019.

[9] A. Gupta, V. Kaushik, and S. Gupta. "Intent Classification and Entity Extraction for E-commerce Search Queries." Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing, 2020.

[10] M. Porcheron, J. E. Fischer, S. Reeves, and S. Sharples. "Voice Interfaces in Everyday Life." Proceedings of the 2018 CHI Conference on Human Factors in Computing Systems, Paper 640, 2018.

[11] A. Joshi, A. Prabhu, M. Shrivastava, and V. Varma. "A Survey of Code-Mixing in NLP." Proceedings of the First Workshop on Computational Approaches to Code Switching, 2020.

[12] MDN Web Docs. "Web Speech API - SpeechRecognition." Mozilla Developer Network, 2024. Available: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition

[13] Socket.IO Documentation. "How it works." Socket.IO, 2024. Available: https://socket.io/docs/v4/how-it-works

[14] MongoDB Documentation. "MongoDB Manual." MongoDB Inc., 2024. Available: https://www.mongodb.com/docs/manual/

[15] Express.js Documentation. "Express.js Guide." OpenJS Foundation, 2024. Available: https://expressjs.com/en/guide/routing.html

[16] React Documentation. "React Reference." Meta Platforms, 2024. Available: https://react.dev/reference/react

[17] OWASP Foundation. "OWASP Top 10 Web Application Security Risks - 2021." OWASP, 2021. Available: https://owasp.org/Top10/

[18] Google Developers. "Web Speech API Specification." W3C Community Group, 2024.

---

## Appendix A: REST API Endpoint Reference

### Authentication Endpoints (/api/users)

| Method | Path | Description | Auth Required |
|--------|------|-------------|--------------|
| POST | / | Register new user account | No |
| POST | /login | Authenticate and receive JWT | No |
| POST | /forgotpassword | Request password reset email | No |
| PUT | /resetpassword/:token | Reset password using token | No |
| GET | /verify/:token | Verify email address | No |
| POST | /resend-verification | Resend verification email | No |
| GET | /profile | Get authenticated user's profile | Yes |
| PUT | /profile | Update authenticated user's profile | Yes |
| GET | / | List all users (admin only) | Yes (Admin) |
| DELETE | /:id | Delete user account (admin only) | Yes (Admin) |

### Product Endpoints (/api/products)

| Method | Path | Description | Auth Required |
|--------|------|-------------|--------------|
| GET | / | List products with pagination and filters | No |
| POST | / | Create new product | Yes (Admin) |
| GET | /export | Export products as CSV | Yes (Admin) |
| POST | /import | Import products from CSV | Yes (Admin) |
| GET | /admin/all | List all products including inactive | Yes (Admin) |
| GET | /:id | Get single product details | No |
| PUT | /:id | Update product | Yes (Admin) |
| DELETE | /:id | Delete product | Yes (Admin) |
| PATCH | /:id/status | Toggle product active status | Yes (Admin) |
| GET | /:id/review-eligibility | Check if user can review product | Yes |
| POST | /:id/reviews | Submit product review | Yes |

### Order Endpoints (/api/orders)

| Method | Path | Description | Auth Required |
|--------|------|-------------|--------------|
| POST | / | Create order from cart | Yes |
| GET | / | List all orders | Yes (Admin) |
| GET | /myorders | List authenticated user's orders | Yes |
| GET | /profit-loss | Get financial statistics | Yes (Admin) |
| GET | /financial-report | Export financial report as CSV | Yes (Admin) |
| GET | /:id | Get order details | Yes |
| GET | /:id/track | Public order tracking | No |
| PUT | /:id | Update order status | Yes (Admin) |
| PUT | /:id/ship | Mark order as shipped | Yes (Admin) |
| PUT | /:id/deliver | Mark order as delivered | Yes (Admin) |

### Additional Endpoints

| Module | Method | Path | Description | Auth |
|--------|--------|------|-------------|------|
| Categories | GET/POST | /api/categories | List/Create | No/Admin |
| Categories | PUT/DELETE | /api/categories/:id | Update/Delete | Admin |
| Suppliers | GET/POST | /api/suppliers | List/Create | Admin |
| Suppliers | PUT/DELETE | /api/suppliers/:id | Update/Delete | Admin |
| Coupons | POST | /api/coupons | Create coupon | Admin |
| Coupons | GET | /api/coupons | List coupons | Admin |
| Coupons | POST | /api/coupons/validate | Validate code | Yes |
| Coupons | DELETE | /api/coupons/:id | Delete coupon | Admin |
| Voice AI | POST | /api/ai/command | Process voice command | No |
| Cart | GET/POST | /api/cart | Get/Update cart | Yes |
| Marketing | GET/PUT | /api/marketing/announcements | Get/Update | No/Admin |
| Marketing | GET/POST | /api/marketing/banners | List/Create | No/Admin |
| Marketing | DELETE | /api/marketing/banners/:id | Delete banner | Admin |
| Marketing | GET | /api/marketing/emails/export | Export emails CSV | Admin |
| Delivery | GET/POST | /api/delivery | Rates management | No/Admin |
| Delivery | GET/POST | /api/delivery/zones | Zone management | No/Admin |
| Refund | GET | /api/refund/policy | Get refund policy | No |
| Refund | PUT | /api/refund/policy | Update policy | Admin |
| Refund | POST | /api/refund/request | Submit refund | Yes |
| Refund | GET | /api/refund/requests | List requests | Admin |
| Refund | PATCH | /api/refund/requests/:id | Process refund | Admin |
| Reviews | GET/POST | /api/reviews | List/Create | No/Yes |
| Upload | POST | /api/upload/proof | Upload image | Yes |

---

## Appendix B: Installation and Setup Guide

### Prerequisites

The following software must be installed on the development machine:
- Node.js version 18 or higher (LTS recommended)
- npm version 9 or higher (included with Node.js)
- Git version control
- A modern web browser (Google Chrome recommended for best speech recognition)
- A MongoDB Atlas account (free tier is sufficient)
- A Cloudinary account (free tier provides 25GB storage)
- A Gmail account with App Password enabled (for email functionality)

### Backend Setup

Navigate to the backend directory and install dependencies:
```
cd backend
npm install
```

Create a file named `.env` in the backend directory with the following environment variables:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/vocomart
JWT_SECRET=your_secure_random_string
CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
SMTP_EMAIL=your_gmail_address@gmail.com
SMTP_PASSWORD=your_gmail_app_password
FROM_NAME=VocoMart
FROM_EMAIL=your_gmail_address@gmail.com
FRONTEND_URL=http://localhost:5173
PORT=5000
```

Start the backend development server:
```
npm run dev
```

The server will connect to MongoDB Atlas, seed default product categories if the database is empty, train the NLP model (or load a pre-trained model if one exists), and begin listening on port 5000.

### Frontend Setup

Navigate to the frontend directory and install dependencies:
```
cd frontend
npm install
```

Create a file named `.env` in the frontend directory:
```
VITE_BACKEND_URL=http://localhost:5000
```

Start the frontend development server:
```
npm run dev
```

The application will be available at http://localhost:5173.

### Creating the First Admin Account

Register a regular user account through the registration page at /register. Open the MongoDB Atlas web interface, navigate to the vocomart database, and open the users collection. Find the document for the newly registered user and change the `isAdmin` field from `false` to `true`. Log out of the application and log back in. The admin dashboard will now be accessible through the admin panel link in the navigation bar.

### Production Build

To create an optimized production build of the frontend:
```
cd frontend
npm run build
```

The compiled output will be placed in the `frontend/dist` directory, ready for deployment to any static file hosting service, CDN, or web server. Configure the VITE_BACKEND_URL in the production `.env` file to point to the production backend server URL before building.

---

*End of Report*
