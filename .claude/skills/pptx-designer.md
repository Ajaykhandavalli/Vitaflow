# PPTX Designer Skill

## Overview
Creates professional PowerPoint presentations through a multi-skill workflow that integrates:
- **Research Skill** - Gathers topic information (WebSearch, Context7 MCPs)
- **Content Structure Skill** - Applies pyramid principle for narrative
- **Icon Fetch Skill** - Gets icons from Iconify MCP
- **PPTX Generation Skill** - Creates the actual file via PptxGenJS

## Trigger Phrases
- "create a presentation about..."
- "create a deck for..."
- "make slides on..."
- "design a pitch deck"
- "create pptx"

## Workflow Architecture

```
User Input
    │
    ▼
┌─────────────────┐     ┌─────────────────┐
│  Research Skill │────▶│ Content         │
│  (WebSearch,    │     │ Structure Skill │
│   Context7 MCP) │     │ (Pyramid        │
└─────────────────┘     │  Principle)     │
                        └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │ Icon Fetch Skill│
                        │ (Iconify MCP)   │
                        └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │ PPTX Generation │
                        │ (PptxGenJS)     │
                        └────────┬────────┘
                                 │
                                 ▼
                           .pptx file
```

## Deterministic Execution

After designing the workflow interactively, generate a Python script for reproducible execution:

```python
from scripts.workflows.skill_orchestrator import create_presentation_workflow

# Create workflow
workflow = create_presentation_workflow(
    topic="Q4 Business Review",
    audience="executive",
    template="consulting"
)

# Execute
results = workflow.execute()

# Generate standalone script for future use
workflow.generate_python_script("scripts/workflows/q4_review_workflow.py")
```

## Available Templates
- `consulting` - Navy/teal, McKinsey-style
- `modern` - Indigo/purple, contemporary
- `dark` - Dark background, high contrast

## Slide Types
1. Title slide
2. Content slide (bullets)
3. Chart slide (data visualization)
4. Comparison slide (side-by-side)
5. Closing slide (CTA)

## MCP Dependencies
- `iconify` - Icon search and retrieval
- `context7` - Documentation lookup (optional)
- `supabase` - Data queries (optional)

## Example Usage

### Interactive (via Claude Code)
```
User: Create a presentation about AI trends for our board meeting

Claude: I'll create a professional presentation using the PPTX Designer skill...
[Executes workflow, generates .pptx file]
```

### Deterministic (via Python script)
```bash
python scripts/workflows/generated_presentation_workflow.py
```

## Output
- `presentations/output/presentation_YYYYMMDD_HHMMSS.pptx`
- Optional: `speaker-notes.md`
