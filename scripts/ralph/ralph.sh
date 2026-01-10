#!/bin/bash
# Ralph for Claude Code
# Usage: ./scripts/ralph/ralph.sh [max_iterations]
# 
# An autonomous AI agent loop that runs Claude Code repeatedly 
# until all PRD items are complete.

set -e

MAX_ITERATIONS=${1:-10}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PRD_FILE="$SCRIPT_DIR/prd.json"
PROGRESS_FILE="$SCRIPT_DIR/progress.txt"
PROMPT_FILE="$SCRIPT_DIR/prompt.md"
ARCHIVE_DIR="$SCRIPT_DIR/archive"
LAST_BRANCH_FILE="$SCRIPT_DIR/.last-branch"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     🤖 Ralph for Claude Code           ║${NC}"
echo -e "${BLUE}║     Autonomous PRD Implementation      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Check dependencies
if ! command -v claude &> /dev/null; then
    echo -e "${RED}Error: Claude Code CLI not found. Install with: npm install -g @anthropic-ai/claude-code${NC}"
    exit 1
fi

if ! command -v jq &> /dev/null; then
    echo -e "${RED}Error: jq not found. Install with: brew install jq (macOS) or apt install jq (Linux)${NC}"
    exit 1
fi

# Check required files exist
if [ ! -f "$PRD_FILE" ]; then
    echo -e "${RED}Error: prd.json not found at $PRD_FILE${NC}"
    exit 1
fi

if [ ! -f "$PROMPT_FILE" ]; then
    echo -e "${RED}Error: prompt.md not found at $PROMPT_FILE${NC}"
    exit 1
fi

# Initialize progress.txt if it doesn't exist
if [ ! -f "$PROGRESS_FILE" ]; then
    echo "# Progress Log" > "$PROGRESS_FILE"
    echo "" >> "$PROGRESS_FILE"
    echo "## Codebase Patterns" >> "$PROGRESS_FILE"
    echo "(Ralph will update this section)" >> "$PROGRESS_FILE"
    echo "" >> "$PROGRESS_FILE"
    echo "## Learnings" >> "$PROGRESS_FILE"
    echo "(Ralph will append learnings after each iteration)" >> "$PROGRESS_FILE"
fi

# Archive previous run if branch changed
if [ -f "$PRD_FILE" ] && [ -f "$LAST_BRANCH_FILE" ]; then
    CURRENT_BRANCH=$(jq -r '.branchName // empty' "$PRD_FILE" 2>/dev/null || echo "")
    LAST_BRANCH=$(cat "$LAST_BRANCH_FILE" 2>/dev/null || echo "")
    
    if [ -n "$CURRENT_BRANCH" ] && [ -n "$LAST_BRANCH" ] && [ "$CURRENT_BRANCH" != "$LAST_BRANCH" ]; then
        DATE=$(date +%Y-%m-%d)
        FOLDER_NAME=$(echo "$LAST_BRANCH" | sed 's|^ralph/||')
        ARCHIVE_FOLDER="$ARCHIVE_DIR/$DATE-$FOLDER_NAME"
        
        echo -e "${YELLOW}Archiving previous run to $ARCHIVE_FOLDER${NC}"
        mkdir -p "$ARCHIVE_FOLDER"
        
        [ -f "$PRD_FILE" ] && cp "$PRD_FILE" "$ARCHIVE_FOLDER/"
        [ -f "$PROGRESS_FILE" ] && cp "$PROGRESS_FILE" "$ARCHIVE_FOLDER/"
        
        # Reset progress for new feature
        echo "# Progress Log - $(jq -r '.project' "$PRD_FILE")" > "$PROGRESS_FILE"
        echo "" >> "$PROGRESS_FILE"
        echo "## Codebase Patterns" >> "$PROGRESS_FILE"
        echo "" >> "$PROGRESS_FILE"
        echo "## Learnings" >> "$PROGRESS_FILE"
    fi
fi

# Save current branch
CURRENT_BRANCH=$(jq -r '.branchName // empty' "$PRD_FILE" 2>/dev/null || echo "")
if [ -n "$CURRENT_BRANCH" ]; then
    echo "$CURRENT_BRANCH" > "$LAST_BRANCH_FILE"
fi

# Get project info
PROJECT_NAME=$(jq -r '.project // "Unknown"' "$PRD_FILE")
BRANCH_NAME=$(jq -r '.branchName // "main"' "$PRD_FILE")

echo -e "${GREEN}Project: $PROJECT_NAME${NC}"
echo -e "${GREEN}Branch: $BRANCH_NAME${NC}"
echo -e "${GREEN}Max iterations: $MAX_ITERATIONS${NC}"
echo ""

# Main loop
for ((i=1; i<=MAX_ITERATIONS; i++)); do
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}  Iteration $i of $MAX_ITERATIONS${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    
    # Check if all stories are complete
    INCOMPLETE=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
    
    if [ "$INCOMPLETE" -eq 0 ]; then
        echo ""
        echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║  🎉 ALL STORIES COMPLETE!              ║${NC}"
        echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
        echo ""
        
        # Show summary
        TOTAL=$(jq '.userStories | length' "$PRD_FILE")
        echo -e "${GREEN}Completed $TOTAL stories in $((i-1)) iterations${NC}"
        exit 0
    fi
    
    # Show current status
    TOTAL=$(jq '.userStories | length' "$PRD_FILE")
    COMPLETE=$((TOTAL - INCOMPLETE))
    echo -e "${YELLOW}Progress: $COMPLETE/$TOTAL stories complete${NC}"
    
    # Get next story
    NEXT_STORY=$(jq -r '[.userStories[] | select(.passes == false)] | sort_by(.priority) | .[0] | "\(.id): \(.title)"' "$PRD_FILE")
    echo -e "${YELLOW}Next story: $NEXT_STORY${NC}"
    echo ""
    
    # Read the prompt template
    PROMPT=$(cat "$PROMPT_FILE")
    
    # Run Claude Code with the prompt
    # Using --print for non-interactive mode, pipe prompt via stdin
    echo -e "${BLUE}Starting Claude Code...${NC}"
    echo ""
    
    # Create a temporary file with the full prompt
    TEMP_PROMPT=$(mktemp)
    echo "$PROMPT" > "$TEMP_PROMPT"
    
    # Run Claude Code
    # Note: Adjust flags based on your Claude Code version
    if claude --print < "$TEMP_PROMPT" 2>&1 | tee /tmp/ralph-output-$i.log; then
        echo ""
        echo -e "${GREEN}✓ Iteration $i completed${NC}"
    else
        echo ""
        echo -e "${RED}✗ Iteration $i failed - check /tmp/ralph-output-$i.log${NC}"
    fi
    
    rm -f "$TEMP_PROMPT"
    
    # Check for COMPLETE signal in output
    if grep -q "COMPLETE" /tmp/ralph-output-$i.log 2>/dev/null; then
        echo ""
        echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║  🎉 RALPH SIGNALED COMPLETE!           ║${NC}"
        echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
        exit 0
    fi
    
    # Small delay between iterations
    sleep 2
done

echo ""
echo -e "${YELLOW}╔════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  Max iterations reached ($MAX_ITERATIONS)            ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════╝${NC}"

# Final status
INCOMPLETE=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
TOTAL=$(jq '.userStories | length' "$PRD_FILE")
COMPLETE=$((TOTAL - INCOMPLETE))
echo -e "${YELLOW}Final progress: $COMPLETE/$TOTAL stories complete${NC}"
echo -e "${YELLOW}Run again to continue: ./scripts/ralph/ralph.sh${NC}"
