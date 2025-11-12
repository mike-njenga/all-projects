#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}"
echo "╔════════════════════════════════════════════════════╗"
echo "║   Task Management System - Backend Setup          ║"
echo "╚════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check if Node.js is installed
echo -e "${YELLOW}Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js ${NODE_VERSION} is installed${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}Error: npm is not installed. Please install npm first.${NC}"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓ npm ${NPM_VERSION} is installed${NC}"

# Install dependencies
echo -e "\n${YELLOW}Installing dependencies...${NC}"
npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dependencies installed successfully${NC}"
else
    echo -e "${RED}Error: Failed to install dependencies${NC}"
    exit 1
fi

# Check if .env file exists
echo -e "\n${YELLOW}Checking environment configuration...${NC}"
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env file from template...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
    echo -e "${YELLOW}⚠ Please edit .env file with your Supabase credentials${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

# Check if .env has Supabase credentials
if grep -q "your_supabase_project_url" .env 2>/dev/null; then
    echo -e "${YELLOW}⚠ Warning: Please update your Supabase credentials in .env file${NC}"
fi

echo -e "\n${GREEN}╔════════════════════════════════════════════════════╗"
echo "║   Setup Complete!                                  ║"
echo "╚════════════════════════════════════════════════════╝${NC}"

echo -e "\n${YELLOW}Next steps:${NC}"
echo "1. Set up Supabase (see SUPABASE_SETUP.md)"
echo "2. Update .env with your Supabase credentials"
echo "3. Run: npm run dev"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"