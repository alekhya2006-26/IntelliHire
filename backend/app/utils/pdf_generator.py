import os
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

def generate_report_pdf(report: dict, user: dict, interview: dict) -> BytesIO:
    """
    Generates a beautifully formatted PDF report for the mock interview feedback.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, 
        pagesize=letter,
        rightMargin=36, 
        leftMargin=36, 
        topMargin=36, 
        bottomMargin=36
    )

    styles = getSampleStyleSheet()
    
    # Custom Brand Colors
    PRIMARY_COLOR = colors.HexColor("#2563EB")
    SECONDARY_COLOR = colors.HexColor("#7C3AED")
    TEXT_COLOR = colors.HexColor("#09090B")
    MUTED_COLOR = colors.HexColor("#71717A")
    LIGHT_BG = colors.HexColor("#F4F4F5")

    # Custom Paragraph Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=PRIMARY_COLOR,
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=MUTED_COLOR,
        spaceAfter=15
    )

    h1_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=PRIMARY_COLOR,
        spaceBefore=12,
        spaceAfter=8,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=TEXT_COLOR
    )

    bold_body_style = ParagraphStyle(
        'BodyTextBold',
        parent=body_style,
        fontName='Helvetica-Bold'
    )

    roadmap_day_style = ParagraphStyle(
        'RoadmapDay',
        parent=body_style,
        fontName='Helvetica-Bold',
        textColor=SECONDARY_COLOR
    )

    elements = []

    # 1. Header Band
    elements.append(Paragraph("InterviewIQ AI — Intelligence Diagnostic Report", title_style))
    elements.append(Paragraph(f"Compiled on {datetime.utcnow().strftime('%B %d, %Y') if 'datetime' in globals() else 'July 04, 2026'}. Powered by Gemini LLMs.", subtitle_style))
    elements.append(Spacer(1, 10))

    # Resolve date
    import datetime

    # 2. Metadata Table
    meta_data = [
        [Paragraph("<b>Candidate Name:</b>", body_style), Paragraph(user.get("name", "N/A"), body_style),
         Paragraph("<b>Target Company:</b>", body_style), Paragraph(interview.get("company", "N/A"), body_style)],
        [Paragraph("<b>Target Role:</b>", body_style), Paragraph(interview.get("role", "N/A"), body_style),
         Paragraph("<b>Difficulty Mode:</b>", body_style), Paragraph(interview.get("difficulty", "N/A"), body_style)]
    ]
    meta_table = Table(meta_data, colWidths=[100, 160, 100, 160])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), LIGHT_BG),
        ('PADDING', (0,0), (-1,-1), 8),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('LINEBELOW', (0,0), (-1,-1), 1, colors.HexColor("#E4E4E7")),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
    ]))
    elements.append(meta_table)
    elements.append(Spacer(1, 20))

    # 3. Overall Scoring Grid Table
    elements.append(Paragraph("Diagnostic Scores", h1_style))
    scores_data = [
        [Paragraph("<b>Overall Score</b>", bold_body_style), 
         Paragraph("<b>Technical Accuracy</b>", bold_body_style), 
         Paragraph("<b>Communication</b>", bold_body_style), 
         Paragraph("<b>Confidence</b>", bold_body_style), 
         Paragraph("<b>Problem Solving</b>", bold_body_style)],
        [Paragraph(f"{report.get('overallScore', 0)}%", bold_body_style),
         Paragraph(f"{report.get('technicalScore', 0)}%", body_style),
         Paragraph(f"{report.get('communicationScore', 0)}%", body_style),
         Paragraph(f"{report.get('confidenceScore', 0)}%", body_style),
         Paragraph(f"{report.get('problemSolvingScore', 0)}%", body_style)]
    ]
    scores_table = Table(scores_data, colWidths=[108, 108, 108, 108, 108])
    scores_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), PRIMARY_COLOR),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('PADDING', (0,0), (-1,-1), 8),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E4E4E7")),
    ]))
    # Quick fix for headers color
    for i in range(5):
        scores_data[0][i].style.textColor = colors.white
    
    elements.append(scores_table)
    elements.append(Spacer(1, 20))

    # 4. Detected Gaps & Recommended Courses
    elements.append(Paragraph("Identified Tech/Behavioral Gaps", h1_style))
    for gap in report.get("skillGapAnalysis", []):
        gap_title = f"<b>{gap.get('skill', 'Skill Gap')}</b> — <font color='red'><b>{gap.get('gapLevel', 'Medium')} Gap</b></font>"
        elements.append(Paragraph(gap_title, bold_body_style))
        elements.append(Paragraph(gap.get("description", ""), body_style))
        
        # Resources
        res_list = []
        for r in gap.get("resources", []):
            res_list.append(f"{r.get('type', 'Material').capitalize()}: {r.get('title')} ({r.get('url')})")
        if res_list:
            elements.append(Paragraph(f"<b>Suggested Material:</b> {', '.join(res_list)}", body_style))
        elements.append(Spacer(1, 10))
    elements.append(Spacer(1, 10))

    # 5. 7-Day Personalized Study Roadmap
    elements.append(Paragraph("Personalized 7-Day Roadmap", h1_style))
    roadmap_data = []
    for day in report.get("weeklyRoadmap", []):
        roadmap_data.append([
            Paragraph(day.get("day", ""), roadmap_day_style),
            Paragraph(f"<b>{day.get('topic', '')}</b><br/>{day.get('focusArea', '')}", body_style)
        ])
    
    roadmap_table = Table(roadmap_data, colWidths=[80, 460])
    roadmap_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('PADDING', (0,0), (-1,-1), 6),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor("#F4F4F5")),
    ]))
    elements.append(roadmap_table)

    # Build PDF doc
    doc.build(elements)
    buffer.seek(0)
    return buffer
