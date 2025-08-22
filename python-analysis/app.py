from flask import Flask, request, jsonify
from flask_cors import CORS
import nltk
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.corpus import stopwords
from nltk.tag import pos_tag
from textblob import TextBlob
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import re
import json
from transformers import pipeline
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('taggers/averaged_perceptron_tagger')
except LookupError:
    nltk.download('averaged_perceptron_tagger')

# Initialize sentiment analyzers
vader_analyzer = SentimentIntensityAnalyzer()

# Initialize transformers pipeline for more advanced analysis
try:
    sentiment_pipeline = pipeline("sentiment-analysis", model="cardiffnlp/twitter-roberta-base-sentiment-latest")
except:
    sentiment_pipeline = None

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'AI Text Analysis Service',
        'version': '1.0.0'
    })

@app.route('/analyze', methods=['POST'])
def analyze_text():
    try:
        data = request.get_json()
        text = data.get('text', '')
        analysis_type = data.get('type', 'comprehensive')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        # Perform analysis based on type
        if analysis_type == 'comprehensive':
            result = comprehensive_analysis(text)
        elif analysis_type == 'sentiment':
            result = sentiment_analysis(text)
        elif analysis_type == 'keywords':
            result = keyword_analysis(text)
        elif analysis_type == 'tone':
            result = tone_analysis(text)
        else:
            result = comprehensive_analysis(text)
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/analyze-interview-answer', methods=['POST'])
def analyze_interview_answer():
    try:
        data = request.get_json()
        answer = data.get('answer', '')
        question = data.get('question', '')
        interview_type = data.get('interview_type', 'general')
        
        if not answer:
            return jsonify({'error': 'No answer provided'}), 400
        
        # Perform interview-specific analysis
        result = interview_answer_analysis(answer, question, interview_type)
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def comprehensive_analysis(text):
    """Perform comprehensive text analysis"""
    return {
        'sentiment': sentiment_analysis(text),
        'keywords': keyword_analysis(text),
        'tone': tone_analysis(text),
        'readability': readability_analysis(text),
        'structure': structure_analysis(text)
    }

def sentiment_analysis(text):
    """Analyze sentiment using multiple approaches"""
    # VADER sentiment analysis
    vader_scores = vader_analyzer.polarity_scores(text)
    
    # TextBlob sentiment analysis
    blob = TextBlob(text)
    textblob_polarity = blob.sentiment.polarity
    textblob_subjectivity = blob.sentiment.subjectivity
    
    # Determine overall sentiment
    if vader_scores['compound'] >= 0.05:
        overall_sentiment = 'positive'
    elif vader_scores['compound'] <= -0.05:
        overall_sentiment = 'negative'
    else:
        overall_sentiment = 'neutral'
    
    return {
        'overall_sentiment': overall_sentiment,
        'vader_scores': vader_scores,
        'textblob_polarity': textblob_polarity,
        'textblob_subjectivity': textblob_subjectivity,
        'confidence': abs(vader_scores['compound'])
    }

def keyword_analysis(text):
    """Extract and analyze keywords"""
    # Tokenize and clean text
    tokens = word_tokenize(text.lower())
    stop_words = set(stopwords.words('english'))
    
    # Remove stopwords and punctuation
    keywords = [word for word in tokens if word.isalnum() and word not in stop_words]
    
    # Get POS tags
    pos_tags = pos_tag(keywords)
    
    # Categorize keywords
    nouns = [word for word, pos in pos_tags if pos.startswith('NN')]
    verbs = [word for word, pos in pos_tags if pos.startswith('VB')]
    adjectives = [word for word, pos in pos_tags if pos.startswith('JJ')]
    
    # Count frequencies
    from collections import Counter
    keyword_freq = Counter(keywords)
    top_keywords = keyword_freq.most_common(10)
    
    return {
        'keywords': list(set(keywords)),
        'top_keywords': top_keywords,
        'nouns': list(set(nouns)),
        'verbs': list(set(verbs)),
        'adjectives': list(set(adjectives)),
        'keyword_count': len(keywords)
    }

def tone_analysis(text):
    """Analyze the tone of the text"""
    # Analyze emotional tone
    emotions = analyze_emotions(text)
    
    # Analyze formality
    formality_score = analyze_formality(text)
    
    # Analyze confidence
    confidence_score = analyze_confidence(text)
    
    return {
        'emotions': emotions,
        'formality': formality_score,
        'confidence': confidence_score,
        'overall_tone': determine_overall_tone(emotions, formality_score, confidence_score)
    }

def analyze_emotions(text):
    """Analyze emotional content"""
    emotions = {
        'excitement': 0,
        'confidence': 0,
        'nervousness': 0,
        'enthusiasm': 0,
        'uncertainty': 0
    }
    
    text_lower = text.lower()
    
    # Simple keyword-based emotion detection
    excitement_words = ['excited', 'thrilled', 'amazing', 'incredible', 'fantastic']
    confidence_words = ['confident', 'sure', 'certain', 'definitely', 'absolutely']
    nervousness_words = ['nervous', 'anxious', 'worried', 'concerned', 'unsure']
    enthusiasm_words = ['passionate', 'enthusiastic', 'motivated', 'inspired', 'eager']
    uncertainty_words = ['maybe', 'perhaps', 'might', 'could', 'possibly']
    
    for word in excitement_words:
        emotions['excitement'] += text_lower.count(word)
    
    for word in confidence_words:
        emotions['confidence'] += text_lower.count(word)
    
    for word in nervousness_words:
        emotions['nervousness'] += text_lower.count(word)
    
    for word in enthusiasm_words:
        emotions['enthusiasm'] += text_lower.count(word)
    
    for word in uncertainty_words:
        emotions['uncertainty'] += text_lower.count(word)
    
    return emotions

def analyze_formality(text):
    """Analyze the formality level of the text"""
    formal_words = ['therefore', 'furthermore', 'moreover', 'consequently', 'subsequently']
    informal_words = ['gonna', 'wanna', 'yeah', 'okay', 'cool', 'awesome']
    
    text_lower = text.lower()
    formal_count = sum(text_lower.count(word) for word in formal_words)
    informal_count = sum(text_lower.count(word) for word in informal_words)
    
    if formal_count > informal_count:
        return 'formal'
    elif informal_count > formal_count:
        return 'informal'
    else:
        return 'neutral'

def analyze_confidence(text):
    """Analyze confidence level in the text"""
    confident_words = ['definitely', 'certainly', 'absolutely', 'sure', 'confident']
    uncertain_words = ['maybe', 'perhaps', 'might', 'could', 'possibly', 'think']
    
    text_lower = text.lower()
    confident_count = sum(text_lower.count(word) for word in confident_words)
    uncertain_count = sum(text_lower.count(word) for word in uncertain_words)
    
    if confident_count > uncertain_count:
        return 'high'
    elif uncertain_count > confident_count:
        return 'low'
    else:
        return 'medium'

def determine_overall_tone(emotions, formality, confidence):
    """Determine the overall tone based on various factors"""
    if emotions['confidence'] > emotions['nervousness'] and confidence == 'high':
        return 'confident'
    elif emotions['nervousness'] > emotions['confidence']:
        return 'nervous'
    elif emotions['enthusiasm'] > emotions['uncertainty']:
        return 'enthusiastic'
    elif emotions['uncertainty'] > emotions['confidence']:
        return 'uncertain'
    else:
        return 'neutral'

def readability_analysis(text):
    """Analyze text readability"""
    sentences = sent_tokenize(text)
    words = word_tokenize(text)
    
    # Calculate basic metrics
    avg_sentence_length = len(words) / len(sentences) if sentences else 0
    avg_word_length = sum(len(word) for word in words) / len(words) if words else 0
    
    # Determine readability level
    if avg_sentence_length < 10 and avg_word_length < 5:
        readability = 'easy'
    elif avg_sentence_length < 20 and avg_word_length < 6:
        readability = 'medium'
    else:
        readability = 'complex'
    
    return {
        'avg_sentence_length': round(avg_sentence_length, 2),
        'avg_word_length': round(avg_word_length, 2),
        'sentence_count': len(sentences),
        'word_count': len(words),
        'readability_level': readability
    }

def structure_analysis(text):
    """Analyze text structure"""
    sentences = sent_tokenize(text)
    
    # Check for STAR method usage (for behavioral questions)
    star_indicators = {
        'situation': ['situation', 'when', 'time', 'period'],
        'task': ['task', 'responsibility', 'goal', 'objective'],
        'action': ['action', 'did', 'implemented', 'created', 'developed'],
        'result': ['result', 'outcome', 'achieved', 'improved', 'increased']
    }
    
    star_score = 0
    for category, keywords in star_indicators.items():
        for keyword in keywords:
            if keyword in text.lower():
                star_score += 1
                break
    
    return {
        'star_method_score': star_score,
        'star_method_used': star_score >= 3,
        'structure_quality': 'good' if star_score >= 3 else 'needs_improvement'
    }

def interview_answer_analysis(answer, question, interview_type):
    """Specialized analysis for interview answers"""
    # Basic analysis
    sentiment = sentiment_analysis(answer)
    keywords = keyword_analysis(answer)
    tone = tone_analysis(answer)
    structure = structure_analysis(answer)
    
    # Interview-specific analysis
    relevance_score = calculate_relevance(answer, question)
    completeness_score = calculate_completeness(answer)
    specificity_score = calculate_specificity(answer)
    
    # Calculate overall score
    overall_score = calculate_interview_score(
        sentiment, keywords, tone, structure, 
        relevance_score, completeness_score, specificity_score
    )
    
    # Generate feedback
    feedback = generate_interview_feedback(
        sentiment, tone, structure, relevance_score, 
        completeness_score, specificity_score, interview_type
    )
    
    return {
        'overall_score': overall_score,
        'sentiment': sentiment,
        'keywords': keywords,
        'tone': tone,
        'structure': structure,
        'relevance_score': relevance_score,
        'completeness_score': completeness_score,
        'specificity_score': specificity_score,
        'feedback': feedback,
        'suggestions': generate_suggestions(structure, tone, interview_type)
    }

def calculate_relevance(answer, question):
    """Calculate how relevant the answer is to the question"""
    if not question:
        return 70  # Default score if no question provided
    
    # Simple keyword matching
    question_words = set(word_tokenize(question.lower()))
    answer_words = set(word_tokenize(answer.lower()))
    
    common_words = question_words.intersection(answer_words)
    relevance = len(common_words) / len(question_words) * 100
    
    return min(100, max(0, relevance))

def calculate_completeness(answer):
    """Calculate how complete the answer is"""
    sentences = sent_tokenize(answer)
    words = word_tokenize(answer)
    
    # Score based on length and structure
    if len(sentences) >= 3 and len(words) >= 50:
        return 90
    elif len(sentences) >= 2 and len(words) >= 30:
        return 75
    elif len(sentences) >= 1 and len(words) >= 15:
        return 60
    else:
        return 40

def calculate_specificity(answer):
    """Calculate how specific the answer is"""
    # Look for specific indicators
    specific_indicators = ['specifically', 'for example', 'in particular', 'specifically', 'concrete']
    vague_indicators = ['generally', 'usually', 'typically', 'sometimes', 'maybe']
    
    text_lower = answer.lower()
    specific_count = sum(text_lower.count(indicator) for indicator in specific_indicators)
    vague_count = sum(text_lower.count(indicator) for indicator in vague_indicators)
    
    if specific_count > vague_count:
        return 85
    elif specific_count == vague_count:
        return 70
    else:
        return 55

def calculate_interview_score(sentiment, keywords, tone, structure, relevance, completeness, specificity):
    """Calculate overall interview score"""
    # Weighted scoring
    weights = {
        'relevance': 0.25,
        'completeness': 0.20,
        'specificity': 0.20,
        'sentiment': 0.15,
        'structure': 0.10,
        'tone': 0.10
    }
    
    sentiment_score = sentiment['confidence'] * 100
    structure_score = 80 if structure['star_method_used'] else 60
    tone_score = 80 if tone['overall_tone'] in ['confident', 'enthusiastic'] else 60
    
    total_score = (
        relevance * weights['relevance'] +
        completeness * weights['completeness'] +
        specificity * weights['specificity'] +
        sentiment_score * weights['sentiment'] +
        structure_score * weights['structure'] +
        tone_score * weights['tone']
    )
    
    return round(total_score)

def generate_interview_feedback(sentiment, tone, structure, relevance, completeness, specificity, interview_type):
    """Generate constructive feedback for interview answers"""
    feedback = []
    
    if relevance < 70:
        feedback.append("Your answer could be more directly related to the question asked.")
    
    if completeness < 70:
        feedback.append("Consider providing more details and examples to make your answer more complete.")
    
    if specificity < 70:
        feedback.append("Try to include specific examples and concrete details in your response.")
    
    if tone['overall_tone'] == 'nervous':
        feedback.append("Your tone suggests nervousness. Try to speak more confidently and clearly.")
    
    if not structure['star_method_used'] and interview_type == 'behavioral':
        feedback.append("Consider using the STAR method (Situation, Task, Action, Result) for behavioral questions.")
    
    if sentiment['confidence'] < 0.5:
        feedback.append("Your response could convey more confidence and conviction.")
    
    if not feedback:
        feedback.append("Great answer! You provided a well-structured and relevant response.")
    
    return feedback

def generate_suggestions(structure, tone, interview_type):
    """Generate improvement suggestions"""
    suggestions = []
    
    if not structure['star_method_used'] and interview_type == 'behavioral':
        suggestions.append("Practice using the STAR method for behavioral questions")
    
    if tone['overall_tone'] == 'nervous':
        suggestions.append("Practice speaking more confidently and clearly")
    
    suggestions.extend([
        "Prepare specific examples from your experience",
        "Practice your responses beforehand",
        "Focus on clear and concise communication"
    ])
    
    return suggestions[:5]  # Return top 5 suggestions

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True) 