# profiles/pdf_service.py
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.platypus.flowables import HRFlowable
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from datetime import datetime
import os

class PDFGenerator:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self.setup_custom_styles()
    
    def setup_custom_styles(self):
        """Configure les styles personnalisés pour correspondre au template Jean Curier"""
        # Style pour le nom
        if 'NameStyle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='NameStyle',
                parent=self.styles['Heading1'],
                fontSize=18,
                textColor=colors.black,
                spaceAfter=8,
                alignment=0,
                fontName='Helvetica-Bold',
                leading=20
            ))
        
        # Style pour les coordonnées
        if 'ContactStyle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='ContactStyle',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.black,
                spaceAfter=15,
                alignment=0,
                fontName='Helvetica'
            ))
        
        # Style pour les titres de section (en majuscules)
        if 'SectionHeader' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='SectionHeader',
                parent=self.styles['Heading2'],
                fontSize=12,
                textColor=colors.black,
                spaceAfter=10,
                spaceBefore=20,
                fontName='Helvetica-Bold',
                leftIndent=0,
                borderPadding=0
            ))
        
        # Style pour les descriptions de profil
        if 'ProfileStyle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='ProfileStyle',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.black,
                spaceAfter=12,
                fontName='Helvetica',
                leftIndent=0,
                leading=13
            ))
        
        # Style pour les dates d'expérience
        if 'ExperienceDate' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='ExperienceDate',
                parent=self.styles['Normal'],
                fontSize=9,
                textColor=colors.black,
                spaceAfter=2,
                fontName='Helvetica',
                leftIndent=0
            ))
        
        # Style pour les postes
        if 'JobTitle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='JobTitle',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.black,
                spaceAfter=2,
                fontName='Helvetica-Bold',
                leftIndent=0
            ))
        
        # Style pour les entreprises
        if 'CompanyStyle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='CompanyStyle',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.black,
                spaceAfter=6,
                fontName='Helvetica',
                leftIndent=0
            ))
        
        # Style pour les descriptions avec puces
        if 'BulletStyle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='BulletStyle',
                parent=self.styles['Normal'],
                fontSize=9,
                textColor=colors.black,
                spaceAfter=3,
                fontName='Helvetica',
                leftIndent=0,
                leading=11
            ))
        
        # Style pour les compétences
        if 'SkillStyle' not in self.styles:
            self.styles.add(ParagraphStyle(
                name='SkillStyle',
                parent=self.styles['Normal'],
                fontSize=9,
                textColor=colors.black,
                spaceAfter=2,
                leftIndent=0,
                fontName='Helvetica',
                leading=11
            ))

    def generate_cv_pdf(self, user_data):
        """Génère un CV PDF selon le template Jean Curier"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(
            buffer, 
            pagesize=A4, 
            topMargin=2*cm, 
            bottomMargin=2*cm,
            leftMargin=2*cm,
            rightMargin=2*cm
        )
        story = []
        
        # En-tête avec nom et coordonnées
        story.extend(self.create_header(user_data))
        story.append(Spacer(1, 12))
        
        # Ligne de séparation
        story.append(HRFlowable(
            width="100%",
            thickness=0.8,
            color=colors.black,
            spaceAfter=18
        ))
        
        # Sections dans l'ordre exact du template Jean Curier
        sections = [
            ('personal_info', self.create_profile, "PROFIL PROFESSIONNEL"),
            ('skills', self.create_skills, "COMPÉTENCES"),
            ('experiences', self.create_experiences, "PARCOURS PROFESSIONNEL"),
            ('formations', self.create_education, "FORMATION"),
            ('skills', self.create_tools, "OUTILS INFORMATIQUES"),
            ('languages', self.create_languages, "LANGUES"),
            ('personal_info', self.create_interests, "CENTRES D'INTÉRÊT")
        ]
        
        for section_key, section_method, section_title in sections:
            section_data = user_data.get(section_key)
            if section_data or section_key == 'personal_info':
                story.extend(section_method(user_data, section_title))
        
        doc.build(story)
        buffer.seek(0)
        return buffer

    def create_header(self, user_data):
        """Crée l'en-tête avec nom et coordonnées"""
        elements = []
        user = user_data['user']
        personal_info = user_data.get('personal_info', {})
        
        # Nom complet en majuscules
        full_name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip().upper()
        if full_name:
            elements.append(Paragraph(full_name, self.styles['NameStyle']))
        
        # Coordonnées sur une seule ligne
        contact_parts = []
        
        # Adresse
        location_parts = []
        if personal_info.get('postal_code'):
            location_parts.append(personal_info['postal_code'])
        if personal_info.get('city'):
            location_parts.append(personal_info['city'])
        if location_parts:
            contact_parts.append(', '.join(location_parts))
        
        # Téléphone
        if personal_info.get('phone'):
            contact_parts.append(personal_info['phone'])
        
        # Email
        if user.get('email'):
            contact_parts.append(user['email'])
        
        if contact_parts:
            contact_text = ' | '.join(contact_parts)
            elements.append(Paragraph(contact_text, self.styles['ContactStyle']))
        
        return elements

    def create_profile(self, user_data, title="PROFIL PROFESSIONNEL"):
        """Crée la section profil professionnel"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        personal_info = user_data.get('personal_info', {})
        
        if personal_info.get('professional_summary'):
            profile_text = personal_info['professional_summary']
        else:
            # Générer un résumé professionnel basé sur les données
            experiences = user_data.get('experiences', [])
            if experiences:
                total_years = self.calculate_total_experience(experiences)
                latest_exp = experiences[0]
                profile_text = f"Professionnel avec {total_years} ans d'expérience dans le domaine. Compétences avérées en {latest_exp.get('title', 'le secteur')}."
            else:
                profile_text = "Professionnel motivé recherchant de nouvelles opportunités de carrière."
        
        elements.append(Paragraph(profile_text, self.styles['ProfileStyle']))
        elements.append(Spacer(1, 15))
        return elements

    def create_skills(self, user_data, title="COMPÉTENCES"):
        """Crée la section compétences avec puces"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        skills = user_data.get('skills', [])
        
        if skills:
            # Créer une liste à puces des compétences
            skill_list = []
            for skill in skills:
                skill_name = skill.get('name', '').strip()
                if skill_name:
                    skill_list.append(f"• {skill_name}")
            
            if skill_list:
                skills_text = '<br/>'.join(skill_list)
                elements.append(Paragraph(skills_text, self.styles['SkillStyle']))
        else:
            # Compétences par défaut
            default_skills = [
                "• Gestion de projet",
                "• Communication",
                "• Travail d'équipe", 
                "• Résolution de problèmes"
            ]
            elements.append(Paragraph('<br/>'.join(default_skills), self.styles['SkillStyle']))
        
        elements.append(Spacer(1, 15))
        return elements

    def create_experiences(self, user_data, title="PARCOURS PROFESSIONNEL"):
        """Crée la section expériences professionnelles avec format amélioré"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        experiences = user_data.get('experiences', [])
        
        for exp in experiences:
            # Ligne 1: Dates alignées à gauche
            start_date = self.format_date_fr(exp.get('start_date'))
            end_date = "Actuel" if not exp.get('end_date') else self.format_date_fr(exp.get('end_date'))
            date_text = f"{start_date} - {end_date}"
            
            # Ligne 2: Poste en gras
            job_text = f"<b>{exp.get('title', 'Poste non spécifié')}</b>"
            
            # Ligne 3: Entreprise
            company_text = exp.get('company', '')
            
            # Ajouter les éléments avec espacement
            elements.append(Paragraph(date_text, self.styles['ExperienceDate']))
            elements.append(Paragraph(job_text, self.styles['JobTitle']))
            if company_text:
                elements.append(Paragraph(company_text, self.styles['CompanyStyle']))
            
            # Description avec puces
            if exp.get('description'):
                description = self.format_bullet_points(exp['description'])
                elements.append(Paragraph(description, self.styles['BulletStyle']))
            
            elements.append(Spacer(1, 12))
        
        return elements

    def create_education(self, user_data, title="FORMATION"):
        """Crée la section formation formatée"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        formations = user_data.get('formations', [])
        
        for formation in formations:
            # Année
            end_date = self.format_year(formation.get('end_date')) if formation.get('end_date') else formation.get('year', '')
            
            # Diplôme et institution
            degree = formation.get('degree', formation.get('diploma', 'Formation'))
            institution = formation.get('institution', '')
            
            # Format: "Année    Diplôme"
            education_line = f"<b>{degree}</b>"
            if institution:
                education_line += f"<br/>{institution}"
            if end_date:
                education_line = f"{end_date}    {education_line}"
            
            elements.append(Paragraph(education_line, self.styles['ProfileStyle']))
            elements.append(Spacer(1, 8))
        
        return elements

    def create_tools(self, user_data, title="OUTILS INFORMATIQUES"):
        """Crée la section outils informatiques avec notation sur 5"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        skills = user_data.get('skills', [])
        
        # Filtrer les compétences techniques
        tech_skills = [skill for skill in skills if self.is_technical_skill(skill.get('name', ''))]
        
        if tech_skills:
            tools_list = []
            for skill in tech_skills[:6]:  # Limiter à 6 outils max
                skill_name = skill.get('name', '')
                level = skill.get('level', '')
                rating = self.level_to_rating(level)
                tools_list.append(f"• {skill_name} - {rating}/5")
            
            tools_text = '<br/>'.join(tools_list)
            elements.append(Paragraph(tools_text, self.styles['SkillStyle']))
        else:
            # Outils par défaut
            default_tools = [
                "• Microsoft Office - 4/5",
                "• Suite Google - 4/5"
            ]
            elements.append(Paragraph('<br/>'.join(default_tools), self.styles['SkillStyle']))
        
        elements.append(Spacer(1, 15))
        return elements

    def create_languages(self, user_data, title="LANGUES"):
        """Crée la section langues avec tableau formaté"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        languages = user_data.get('languages', [])
        
        if languages:
            # Préparer les données pour le tableau sur deux colonnes
            lang_data = []
            for i in range(0, len(languages), 2):
                row = []
                # Première langue
                if i < len(languages):
                    lang1 = languages[i]
                    name1 = lang1.get('name', '')
                    level1 = self.format_language_level(lang1.get('level', ''))
                    row.append(f"{name1} :")
                    row.append(level1)
                else:
                    row.extend(['', ''])
                
                # Deuxième langue
                if i + 1 < len(languages):
                    lang2 = languages[i + 1]
                    name2 = lang2.get('name', '')
                    level2 = self.format_language_level(lang2.get('level', ''))
                    row.append(f"{name2} :")
                    row.append(level2)
                else:
                    row.extend(['', ''])
                
                lang_data.append(row)
            
            # Créer le tableau
            if lang_data:
                lang_table = Table(lang_data, colWidths=[2.5*cm, 3*cm, 2.5*cm, 3*cm])
                lang_table.setStyle(TableStyle([
                    ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
                    ('FONTSIZE', (0, 0), (-1, -1), 9),
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                    ('LEFTPADDING', (0, 0), (-1, -1), 0),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 5),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
                ]))
                elements.append(lang_table)
        else:
            # Langues par défaut
            default_langs = "Français : Langue maternelle<br/>Anglais : Intermédiaire"
            elements.append(Paragraph(default_langs, self.styles['SkillStyle']))
        
        elements.append(Spacer(1, 15))
        return elements

    def create_interests(self, user_data, title="CENTRES D'INTÉRÊT"):
        """Crée la section centres d'intérêt"""
        elements = []
        elements.append(Paragraph(title.upper(), self.styles['SectionHeader']))
        elements.append(Spacer(1, 8))
        
        personal_info = user_data.get('personal_info', {})
        
        if personal_info.get('interests'):
            interests_text = personal_info['interests']
        else:
            # Centres d'intérêt par défaut formatés
            interests_text = "• Sport : 5 ans de pratique de judo (ceinture marron)<br/>• Littérature de science-fiction"
        
        elements.append(Paragraph(interests_text, self.styles['SkillStyle']))
        elements.append(Spacer(1, 8))
        return elements

    def calculate_total_experience(self, experiences):
        """Calcule le nombre total d'années d'expérience"""
        if not experiences:
            return 0
        
        total_months = 0
        for exp in experiences:
            start_date = exp.get('start_date')
            end_date = exp.get('end_date') or datetime.now().date()
            
            if isinstance(start_date, str):
                start_date = datetime.strptime(start_date, '%Y-%m-%d').date()
            if isinstance(end_date, str):
                end_date = datetime.strptime(end_date, '%Y-%m-%d').date()
            
            if start_date and end_date:
                total_months += (end_date.year - start_date.year) * 12 + (end_date.month - start_date.month)
        
        return max(1, total_months // 12)

    def format_date_fr(self, date_string):
        """Formate une date en format français (MM/YYYY)"""
        if not date_string:
            return ""
        try:
            if isinstance(date_string, str):
                date_obj = datetime.strptime(date_string, '%Y-%m-%d').date()
                return date_obj.strftime('%m/%Y')
            return date_string
        except:
            return date_string

    def format_year(self, date_string):
        """Extrait l'année d'une date"""
        if not date_string:
            return ""
        try:
            if isinstance(date_string, str):
                date_obj = datetime.strptime(date_string, '%Y-%m-%d').date()
                return str(date_obj.year)
            return str(date_string.year) if hasattr(date_string, 'year') else date_string
        except:
            return date_string

    def format_bullet_points(self, description):
        """Formate la description avec des puces indentées"""
        if not description:
            return ""
        
        lines = description.split('\n')
        formatted_lines = []
        for line in lines:
            line = line.strip()
            if line:
                # Supprimer les puces existantes et ajouter la nôtre
                if line.startswith('-') or line.startswith('•'):
                    line = line[1:].strip()
                formatted_lines.append(f"• {line}")
        
        return '<br/>'.join(formatted_lines)

    def is_technical_skill(self, skill_name):
        """Détermine si une compétence est technique"""
        technical_keywords = ['programming', 'development', 'software', 'web', 'mobile', 'database', 
                             'framework', 'tool', 'technology', 'system', 'network', 'office', 'google',
                             'python', 'django', 'javascript', 'react', 'vue', 'angular', 'java', 'c#']
        skill_lower = skill_name.lower()
        return any(keyword in skill_lower for keyword in technical_keywords)

    def level_to_rating(self, level):
        """Convertit un niveau en notation sur 5"""
        level_map = {
            'Expert': '5',
            'Advanced': '4',
            'Intermediate': '3',
            'Beginner': '2',
            'Novice': '1'
        }
        return level_map.get(level, '3')

    def format_language_level(self, level):
        """Formate le niveau de langue selon le standard européen"""
        level_map = {
            'Native': 'Langue maternelle',
            'Fluent': 'Courant',
            'Advanced': 'Avancé',
            'Intermediate': 'Intermédiaire',
            'Beginner': 'Débutant',
            'A1': 'Débutant',
            'A2': 'Élémentaire', 
            'B1': 'Intermédiaire',
            'B2': 'Intermédiaire supérieur',
            'C1': 'Avancé',
            'C2': 'Maîtrise'
        }
        return level_map.get(level, 'Intermédiaire')