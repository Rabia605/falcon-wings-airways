<div align="center">

# Falcon Wings Airways

A flight booking demo with an n8n-powered chat assistant

![Google AI Studio](https://img.shields.io/badge/Google%20AI%20Studio-Interface-4285F4?style=for-the-badge&logo=google&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-Workflow-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)
![Cloud Run](https://img.shields.io/badge/Cloud%20Run-Hosting-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Development-F2A900?style=for-the-badge)

[Live Demo](https://falcon-wings-airways.ai.studio/)

</div>

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Roadmap](#roadmap)
- [Disclaimer](#disclaimer)
- [Author](#author)

## Overview

Falcon Wings Airways brings flight booking, baggage rules and customer questions into one website. The chat assistant, SkyAssist, is connected to an n8n workflow.

## Features

- Explore destinations
- Book flights and reserve seats
- Check flight status
- Calculate baggage allowance and fees
- Ask SkyAssist questions in a chat window

## How It Works

~~~text
Visitor
   |
   v
Web interface (built in Google AI Studio, hosted on Cloud Run)
   |
   v
n8n webhook  ->  SkyAssist workflow  ->  reply to the visitor
~~~

## Tech Stack

| Layer | Tool |
|---|---|
| Interface | Google AI Studio (React, Node.js) |
| Automation | n8n |
| Hosting | Google Cloud Run |

## Getting Started

### Prerequisites

- Node.js
- An n8n instance with the SkyAssist workflow published

### Run locally

~~~bash
git clone https://github.com/Rabia605/falcon-wings-airways.git
cd falcon-wings-airways
npm install
npm run dev
~~~

### Configuration

Set the n8n production webhook URL as an environment variable. Do not commit the real value.

~~~bash
N8N_WEBHOOK_URL=https://your-n8n-domain/webhook/your-path
~~~

## Roadmap

- [ ] Keep the n8n workflow online at all times
- [ ] Store flights, seats and bookings in a database
- [ ] Let SkyAssist book, change and cancel flights
- [ ] Send booking confirmations by email
- [ ] Support Urdu and Roman Urdu

## Disclaimer

This is a portfolio project. Falcon Wings Airways is a fictional airline, and no real tickets are sold. Please do not enter real passport or payment details.

## Author

<div align="center">

**Rabia Noreen**

Software Engineer | Building with AI & ML

[GitHub](https://github.com/Rabia605) | [LinkedIn](https://www.linkedin.com/in/rabianoreen)

</div>
