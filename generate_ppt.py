#!/usr/bin/env python3
"""
OptiDB Presentation Generator
Generates enhanced PowerPoint presentation with all recommendations
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
import os

# ==================== CONFIGURATION ====================
OUTPUT_FILE = "OptiDB_Enhanced_Presentation.pptx"

# Color scheme (don't change - keeping template style)
PRIMARY_BLUE = RGBColor(0, 102, 204)
ACCENT_GREEN = RGBColor(0, 170, 0)
ACCENT_RED = RGBColor(204, 0, 0)
DARK_GRAY = RGBColor(80, 80, 80)
LIGHT_GRAY = RGBColor(240, 240, 240)
WHITE = RGBColor(255, 255, 255)
BLACK = RGBColor(0, 0, 0)

# ==================== SLIDE CONTENT ====================
SLIDES_CONTENT = [
    {
        "title": "OptiDB",
        "subtitle": "Enhancing Physical Database Design with LLM Models and Benchmark-Driven Approach",
        "content": [
            "Vivek Nair (60009220127)",
            "Suyash Konduskar (60009220109)",
            "Saumya Desai (60009220112)",
            "Purnay Kanchi (60009210211)",
            "",
            "Guide: Prof. Mrudul Arkadi",
            "University of Mumbai, A.Y. 2025-26"
        ],
        "type": "title"
    },
    {
        "title": "Problem Statement: Database Optimization Challenge",
        "content": [
            "❌ Manual database tuning is slow, error-prone, and unsustainable",
            "⏱️ DBAs spend hours analyzing query performance",
            "🔧 Changes based on experience, not data-driven validation",
            "⚠️ Failed optimizations require manual rollback",
            "📊 Evolving workloads demand continuous re-tuning"
        ],
        "type": "content"
    },
    {
        "title": "Why Manual Tuning Falls Short",
        "content": [
            "❌ Time-Intensive: Hours to analyze and implement changes",
            "❌ Error-Prone: Human mistakes can break database performance",
            "❌ Reactive: Issues discovered after affecting users",
            "❌ Unsustainable: Constant DBA intervention required",
            "❌ Costly: Expert DBAs are expensive and limited"
        ],
        "type": "content"
    },
    {
        "title": "Existing Solutions: The Missing Pieces",
        "content": [
            "DB-GPT, λ-Tune: Suggest optimizations but don't validate them",
            "LLMIdxAdvis: Only generate index hints, not complete solutions",
            "OtterTune: Requires expensive profiling and manual configuration",
            "E2ETune: Limited to specific database platforms",
            "Problem: No system combines LLM reasoning WITH validation AND safety"
        ],
        "type": "content"
    },
    {
        "title": "Five Critical Gaps We Address",
        "content": [
            "Gap 1: Missing Validation - Existing LLMs suggest changes but don't verify",
            "Gap 2: No Rollback - Failed changes stuck in production",
            "Gap 3: Incomplete Solutions - Only hints, not complete plans",
            "Gap 4: Privacy Concerns - Uploads to external APIs",
            "Gap 5: Manual Effort - DBAs still needed for deployment"
        ],
        "type": "content"
    },
    {
        "title": "Our Solution: OptiDB",
        "content": [
            "✅ AI-Powered Copilot for automated database optimization",
            "✅ Agentic architecture with 4 specialized agents",
            "✅ Empirical validation through benchmark testing",
            "✅ Automatic rollback if performance degrades",
            "✅ Supports both external and in-house LLM models"
        ],
        "type": "content"
    },
    {
        "title": "OptiDB Agentic Architecture",
        "content": [
            "Observer Agent: Analyzes workload patterns and identifies bottlenecks",
            "LLM Reasoning Engine: Generates optimization recommendations",
            "Actor Agent: Safely executes changes in sandbox environment",
            "Benchmark Engine: Validates performance improvements",
            "",
            "All agents work together in orchestrated optimization cycle"
        ],
        "type": "content"
    },
    {
        "title": "Seven-Step Optimization Workflow",
        "content": [
            "Step 1: MONITOR - Collect query logs and metadata",
            "Step 2: ANALYZE - Observer identifies bottlenecks",
            "Step 3: REASON - LLM generates recommendations",
            "Step 4: EXECUTE - Actor applies changes in sandbox",
            "Step 5: BENCHMARK - Test performance improvements",
            "Step 6: DECISION - Deploy if threshold met, else rollback",
            "Step 7: LEARN - Feed results back to LLM"
        ],
        "type": "content"
    },
    {
        "title": "Observer Agent: Workload Analysis",
        "content": [
            "🔍 Analyzes query logs to understand workload patterns",
            "📊 Identifies slow queries, missing indexes, bottlenecks",
            "🗄️ Extracts database schema and access patterns",
            "📈 Calculates metrics: query frequency, execution time, I/O",
            "🎯 Provides context to LLM for informed recommendations"
        ],
        "type": "content"
    },
    {
        "title": "LLM Reasoning Engine: Optimization Generation",
        "content": [
            "🧠 Uses GPT-4 with agentic prompting for reasoning",
            "💡 Generates multiple optimization types:",
            "   • Index creation and modification",
            "   • Query rewrites and transformations",
            "   • Materialized view suggestions",
            "   • Partition strategies"
        ],
        "type": "content"
    },
    {
        "title": "Actor Agent: Safe Execution",
        "content": [
            "🔒 Creates isolated sandbox environment for testing",
            "✅ Executes optimizations without affecting production",
            "🔄 Manages transactions safely with automatic cleanup",
            "📝 Logs all changes for audit and rollback purposes",
            "⚡ Handles concurrent requests with proper locking"
        ],
        "type": "content"
    },
    {
        "title": "Benchmark Engine: Validation Through Testing",
        "content": [
            "🏆 Uses industry-standard benchmarks: TPC-H, TPC-DS, IMDB",
            "📊 Compares before/after performance metrics",
            "✔️ Only deploys optimizations exceeding threshold (e.g., 10%)",
            "📈 Measures: execution time, memory, CPU utilization",
            "🔙 Triggers automatic rollback if performance degrades"
        ],
        "type": "content"
    },
    {
        "title": "Safety & Automatic Rollback Mechanisms",
        "content": [
            "🛡️ Core Philosophy: Treat every optimization as a hypothesis",
            "✅ PASS: Performance improved ≥ threshold → Deploy",
            "❌ FAIL: Performance degraded → Automatic rollback",
            "🔐 Transaction-level isolation prevents data corruption",
            "📊 Continuous monitoring after deployment for regressions"
        ],
        "type": "content"
    },
    {
        "title": "User Interface & Interaction Modes",
        "content": [
            "📂 Schema Explorer: Browse database structure visually",
            "💻 SQL Editor: Write and test queries with AI hints",
            "💬 Ask Mode: Natural language optimization requests",
            "🤖 Agent Mode: Fully autonomous background optimization",
            "📊 Performance Dashboard: Real-time metrics and history"
        ],
        "type": "content"
    },
    {
        "title": "Technology Stack",
        "content": [
            "AI/ML Layer: OpenAI GPT-4, LangGraph, Few-Shot Learning",
            "Backend: FastAPI, SQLAlchemy, PostgreSQL, Celery, Redis",
            "Frontend: React, TypeScript, Tailwind CSS, D3.js",
            "Infrastructure: Docker, Git, PostgreSQL 14+",
            "Deployment: Cloud-ready (AWS, GCP, Azure)"
        ],
        "type": "content"
    },
    {
        "title": "Evaluation: Datasets & Benchmarks",
        "content": [
            "TPC-H: 22 complex analytical queries (1GB-TB size)",
            "TPC-DS: 99 data warehouse queries (1GB-100TB size)",
            "IMDB: Real-world production-like dataset",
            "Test scenarios: Single query, multi-query, complex joins",
            "Success metrics: 40-70% execution time reduction"
        ],
        "type": "content"
    },
    {
        "title": "Expected Performance Improvements",
        "content": [
            "⬇️ Query Execution Time: 40-70% reduction",
            "⬇️ Memory Usage: 25-40% reduction",
            "⬆️ Index Usage: 60-85% improvement",
            "⬇️ Infrastructure Cost: 30-50% reduction",
            "⬆️ System Efficiency: Significant throughput improvement"
        ],
        "type": "content"
    },
    {
        "title": "Implementation Status",
        "content": [
            "✅ COMPLETED: Observer Agent, LLM Engine, Actor Agent",
            "✅ COMPLETED: Benchmark Engine, PostgreSQL Connector",
            "🔄 IN PROGRESS: UI/UX Frontend, Full integration testing",
            "🗓️ PLANNED: Multi-database support, Advanced analytics",
            "📈 Current Phase: Production deployment preparation"
        ],
        "type": "content"
    },
    {
        "title": "Future Roadmap: Five Development Phases",
        "content": [
            "Phase 1 (Current): PostgreSQL single database optimization",
            "Phase 2: Multi-database support (MySQL, Oracle, SQL Server)",
            "Phase 3: Real-time adaptive background optimization",
            "Phase 4: Distributed database and sharding support",
            "Phase 5: Cost-based optimization and cloud integration"
        ],
        "type": "content"
    },
    {
        "title": "Key Advantages of OptiDB",
        "content": [
            "🎯 Empirical Validation: Every change proven before deployment",
            "🔒 Safety-First: Automatic rollback prevents degradation",
            "🚀 Autonomous: Reduces manual DBA intervention by 80%+",
            "💰 Cost-Effective: Optimizes infrastructure spending",
            "🔐 Privacy-Respecting: Local and cloud model support"
        ],
        "type": "content"
    },
    {
        "title": "Thank You!",
        "subtitle": "Questions?",
        "content": [
            "OptiDB: Where AI Meets Database Performance"
        ],
        "type": "title"
    }
]

# ==================== HELPER FUNCTIONS ====================

def add_title_slide(prs, title, subtitle, content_list):
    """Add title slide layout"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    
    # Set background to white
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = WHITE
    
    # Add title
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(1.5), Inches(9), Inches(1.2))
    title_frame = title_box.text_frame
    title_frame.word_wrap = True
    title_p = title_frame.paragraphs[0]
    title_p.text = title
    title_p.font.size = Pt(54)
    title_p.font.bold = True
    title_p.font.color.rgb = PRIMARY_BLUE
    title_p.alignment = PP_ALIGN.CENTER
    
    # Add subtitle
    if subtitle:
        subtitle_box = slide.shapes.add_textbox(Inches(0.5), Inches(2.8), Inches(9), Inches(0.8))
        subtitle_frame = subtitle_box.text_frame
        subtitle_frame.word_wrap = True
        subtitle_p = subtitle_frame.paragraphs[0]
        subtitle_p.text = subtitle
        subtitle_p.font.size = Pt(28)
        subtitle_p.font.color.rgb = PRIMARY_BLUE
        subtitle_p.alignment = PP_ALIGN.CENTER
    
    # Add content
    if content_list:
        content_box = slide.shapes.add_textbox(Inches(1), Inches(3.8), Inches(8), Inches(1.5))
        content_frame = content_box.text_frame
        content_frame.word_wrap = True
        
        for idx, line in enumerate(content_list):
            if idx == 0:
                p = content_frame.paragraphs[0]
            else:
                p = content_frame.add_paragraph()
            
            p.text = line
            p.font.size = Pt(18)
            p.font.color.rgb = DARK_GRAY
            p.alignment = PP_ALIGN.CENTER
            p.space_before = Pt(2)
            p.space_after = Pt(2)

def add_content_slide(prs, title, bullet_points):
    """Add content slide with bullet points"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    
    # Set background to white
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = WHITE
    
    # Add title bar
    title_shape = slide.shapes.add_shape(1, Inches(0), Inches(0), Inches(10), Inches(0.75))
    title_shape.fill.solid()
    title_shape.fill.fore_color.rgb = PRIMARY_BLUE
    title_shape.line.color.rgb = PRIMARY_BLUE
    
    # Add title text
    title_frame = title_shape.text_frame
    title_frame.clear()
    title_p = title_frame.paragraphs[0]
    title_p.text = title
    title_p.font.size = Pt(36)
    title_p.font.bold = True
    title_p.font.color.rgb = WHITE
    title_p.space_before = Pt(8)
    title_p.space_after = Pt(8)
    
    # Add content
    content_box = slide.shapes.add_textbox(Inches(0.7), Inches(1.1), Inches(8.6), Inches(4.3))
    text_frame = content_box.text_frame
    text_frame.word_wrap = True
    
    for idx, point in enumerate(bullet_points):
        if idx == 0:
            p = text_frame.paragraphs[0]
        else:
            p = text_frame.add_paragraph()
        
        p.text = point
        p.font.size = Pt(18)
        p.font.color.rgb = DARK_GRAY
        p.level = 0
        p.space_before = Pt(4)
        p.space_after = Pt(4)
        p.line_spacing = 1.2

# ==================== MAIN EXECUTION ====================

def main():
    """Generate the presentation"""
    print("🚀 Starting OptiDB Presentation Generation...")
    
    # Create presentation
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(5.625)  # 16:9 aspect ratio
    
    print(f"📐 Created presentation with 16:9 aspect ratio")
    
    # Add all slides
    for idx, slide_data in enumerate(SLIDES_CONTENT, 1):
        if slide_data["type"] == "title":
            add_title_slide(prs, 
                           slide_data.get("title", ""),
                           slide_data.get("subtitle", ""),
                           slide_data.get("content", []))
        else:
            add_content_slide(prs,
                             slide_data.get("title", ""),
                             slide_data.get("content", []))
        
        print(f"✅ Added Slide {idx}: {slide_data.get('title', 'Untitled')}")
    
    # Save presentation
    prs.save(OUTPUT_FILE)
    file_size = os.path.getsize(OUTPUT_FILE) / (1024 * 1024)
    
    print(f"\n{'='*60}")
    print(f"✅ PRESENTATION CREATED SUCCESSFULLY!")
    print(f"{'='*60}")
    print(f"📊 File: {OUTPUT_FILE}")
    print(f"📈 Total Slides: {len(prs.slides)}")
    print(f"💾 File Size: {file_size:.2f} MB")
    print(f"✨ Ready to download!")
    print(f"{'='*60}")

if __name__ == "__main__":
    main()
