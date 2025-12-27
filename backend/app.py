from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
from datetime import datetime
import json
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.5-flash-lite')
    logger.info("Gemini API configured successfully")
else:
    model = None
    logger.warning("GEMINI_API_KEY not set, using mock responses")

# In-memory storage (replace with database in production)
users_data = {}
game_sessions = {}
ai_insights = {}

GENTLE_CONTENT_TONE = """
Language requirements:
- Use simple, compassionate language (about a 6th-grade reading level).
- Avoid harsh terms like "correct" or "incorrect"; describe thoughts as supportive, heavy, grounding, or curious.
- Keep explanations very minimal words and maintain a warm, encouraging tone.
"""

GENTLE_FEEDBACK_TONE = """
Feedback requirements:
- Speak in first person as the app ("I notice...", "Let's...").
- Use soft psychological language focused on curiosity and support.
- Avoid words such as "correct", "incorrect", "wrong", or "fail".
- Offer gentle encouragement plus one next step, keeping responses under 60 words.
"""

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

@app.route('/api/onboarding', methods=['POST'])
def process_onboarding():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        onboarding_data = data.get('onboardingData', {})
        
        # Store user onboarding data
        users_data[user_id] = {
            'onboarding': onboarding_data,
            'created_at': datetime.now().isoformat(),
            'last_updated': datetime.now().isoformat()
        }
        
        # Generate AI insights based on onboarding
        ai_insights[user_id] = generate_ai_insights(onboarding_data)
        
        return jsonify({
            "success": True,
            "aiInsights": ai_insights[user_id],
            "recommendedGames": get_recommended_games(ai_insights[user_id])
        })
        
    except Exception as e:
        logger.error(f"Error processing onboarding: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/game-session', methods=['POST'])
def analyze_game_session():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        game_data = data.get('gameData', {})
        game_type = data.get('gameType', '')
        
        # Store game session
        session_id = f"{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        game_sessions[session_id] = {
            'user_id': user_id,
            'game_type': game_type,
            'game_data': game_data,
            'timestamp': datetime.now().isoformat()
        }
        
        # Analyze game performance with AI
        analysis = analyze_game_performance(user_id, game_data, game_type)
        
        # Update user insights
        if user_id in ai_insights:
            ai_insights[user_id] = update_user_insights(ai_insights[user_id], analysis)
        
        return jsonify({
            "success": True,
            "analysis": analysis,
            "updatedInsights": ai_insights.get(user_id, {}),
            "recommendations": get_next_recommendations(user_id)
        })
        
    except Exception as e:
        logger.error(f"Error analyzing game session: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/user-insights/<user_id>', methods=['GET'])
def get_user_insights(user_id):
    try:
        insights = ai_insights.get(user_id, {})
        return jsonify({
            "success": True,
            "insights": insights,
            "recommendedGames": get_recommended_games(insights)
        })
    except Exception as e:
        logger.error(f"Error getting user insights: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-game-content', methods=['POST'])
def generate_game_content():
    try:
        data = request.get_json()
        game_type = data.get('gameType', '')
        user_id = data.get('userId', '')
        difficulty = data.get('difficulty', 'medium')
        previous_content = data.get('previousContent', [])
        
        # Generate AI-powered game content
        content = generate_ai_game_content(game_type, user_id, difficulty, previous_content)
        
        return jsonify({
            "success": True,
            "content": content,
            "metadata": {
                "generated_at": datetime.now().isoformat(),
                "game_type": game_type,
                "difficulty": difficulty,
                "count": len(content)
            }
        })
        
    except Exception as e:
        logger.error(f"Error generating game content: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/assess-game-response', methods=['POST'])
def assess_game_response():
    try:
        data = request.get_json()
        game_type = data.get('gameType', '')
        user_response = data.get('userResponse', {})
        original_content = data.get('originalContent', {})
        
        # Assess user response with AI
        assessment = assess_user_response(game_type, user_response, original_content)
        
        return jsonify({
            "success": True,
            "assessment": assessment,
            "feedback": assessment.get('feedback', 'Good effort!'),
            "score": assessment.get('score', 50)
        })
        
    except Exception as e:
        logger.error(f"Error assessing game response: {str(e)}")
        return jsonify({"error": str(e)}), 500

def generate_ai_insights(onboarding_data):
    """Generate AI insights based on user onboarding data"""
    try:
        prompt = f"""
        Analyze this user's mental health profile and provide personalized insights:
        
        User Profile:
        - Age: {onboarding_data.get('age', 'Not specified')}
        - Gender: {onboarding_data.get('gender', 'Not specified')}
        - Mental Health Concerns: {onboarding_data.get('concerns', [])}
        - Current Mood: {onboarding_data.get('currentMood', 'Not specified')}
        - Stress Level: {onboarding_data.get('stressLevel', 'Not specified')}
        - Sleep Quality: {onboarding_data.get('sleepQuality', 'Not specified')}
        - Social Support: {onboarding_data.get('socialSupport', 'Not specified')}
        - Therapy Experience: {onboarding_data.get('therapyExperience', 'Not specified')}
        - Goals: {onboarding_data.get('goals', [])}
        
        Please provide:
        1. Key mental health patterns and areas of concern
        2. Strengths and positive factors
        3. Recommended CBT techniques and approaches
        4. Personalized therapy goals
        5. Risk factors to monitor
        6. Suggested frequency of app usage
        
        Format as JSON with clear, actionable insights.
        """
        
        if not model:
            logger.warning("Gemini model not available, using fallback")
            return get_fallback_analysis(onboarding_data)
        
        response = model.generate_content(prompt)
        ai_response = response.text
        logger.info(f"Gemini response received: {len(ai_response)} characters")
        
        # Extract JSON from response
        try:
            if '```json' in ai_response:
                json_start = ai_response.find('```json') + 7
                json_end = ai_response.find('```', json_start)
                json_str = ai_response[json_start:json_end].strip()
            elif '{' in ai_response and '}' in ai_response:
                json_start = ai_response.find('{')
                json_end = ai_response.rfind('}') + 1
                json_str = ai_response[json_start:json_end]
            else:
                raise ValueError("No JSON found in response")
            
            insights = json.loads(json_str)
            logger.info("Successfully parsed Gemini analysis")
        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing error: {e}")
            logger.error(f"Response was: {ai_response}")
            return get_fallback_analysis(onboarding_data)
        
        return {
            "profile_analysis": insights,
            "generated_at": datetime.now().isoformat(),
            "confidence_score": 0.85  # Placeholder for AI confidence
        }
        
    except Exception as e:
        logger.error(f"Error generating AI insights: {str(e)}")
        return get_fallback_analysis(onboarding_data)

def get_fallback_analysis(onboarding_data):
    """Fallback analysis when Gemini is not available"""
    concerns = onboarding_data.get('concerns', [])
    mood = onboarding_data.get('currentMood', 3)
    stress = onboarding_data.get('stressLevel', 3)
    
    # Basic analysis based on user data
    patterns = []
    if 'anxiety' in concerns:
        patterns.append("Anxiety-related thought patterns")
    if 'depression' in concerns:
        patterns.append("Depressive thinking patterns")
    if mood <= 2:
        patterns.append("Low mood indicators")
    if stress >= 4:
        patterns.append("High stress levels")
    
    return {
        "profile_analysis": {
            "patterns": patterns or ["General mental health support needed"],
            "strengths": ["Motivated to improve", "Seeking help"],
            "recommendations": ["Start with basic CBT techniques", "Practice mindfulness"],
            "goals": ["Build healthy habits", "Improve emotional regulation"],
            "risk_factors": ["Monitor stress levels", "Watch for mood changes"],
            "frequency": "Daily practice recommended",
            "focus_areas": ["Cognitive restructuring", "Emotion regulation"],
            "difficulty_level": "beginner",
            "therapeutic_approach": "CBT with mindfulness integration"
        },
        "generated_at": datetime.now().isoformat(),
        "confidence_score": 0.6
    }

def analyze_game_performance(user_id, game_data, game_type):
    """Analyze game performance and provide AI insights"""
    try:
        prompt = f"""
        Analyze this user's game performance and provide insights:
        
        Game Type: {game_type}
        Game Data: {json.dumps(game_data, indent=2)}
        
        Please analyze:
        1. Performance patterns and trends
        2. Areas of strength and improvement
        3. Emotional responses and patterns
        4. Cognitive patterns and thinking styles
        5. Recommendations for next steps
        6. Progress indicators
        
        Format as JSON with actionable insights.
        """
        
        if not model:
            logger.warning("Gemini model not available for game analysis")
            return get_fallback_game_analysis(game_data, game_type)
        
        response = model.generate_content(prompt)
        ai_response = response.text
        logger.info(f"Gemini game analysis response: {len(ai_response)} characters")
        
        # Extract JSON from response
        try:
            if '```json' in ai_response:
                json_start = ai_response.find('```json') + 7
                json_end = ai_response.find('```', json_start)
                json_str = ai_response[json_start:json_end].strip()
            elif '{' in ai_response and '}' in ai_response:
                json_start = ai_response.find('{')
                json_end = ai_response.rfind('}') + 1
                json_str = ai_response[json_start:json_end]
            else:
                raise ValueError("No JSON found in game analysis response")
            
            analysis = json.loads(json_str)
            logger.info("Successfully parsed Gemini game analysis")
        except json.JSONDecodeError as e:
            logger.error(f"Game analysis JSON parsing error: {e}")
            return get_fallback_game_analysis(game_data, game_type)
        
        return {
            "performance_analysis": analysis,
            "game_type": game_type,
            "analyzed_at": datetime.now().isoformat(),
            "confidence_score": 0.80
        }
        
    except Exception as e:
        logger.error(f"Error analyzing game performance: {str(e)}")
        return get_fallback_game_analysis(game_data, game_type)

def get_fallback_game_analysis(game_data, game_type):
    """Fallback game analysis when Gemini is not available"""
    score = game_data.get('score', 0)
    timeSpent = game_data.get('timeSpent', 0)
    correctAnswers = game_data.get('correctAnswers', 0)
    totalQuestions = game_data.get('totalQuestions', 1)
    
    accuracy = (correctAnswers / totalQuestions) * 100 if totalQuestions > 0 else 0
    
    # Basic analysis based on performance metrics
    performance_level = "excellent" if accuracy >= 80 else "good" if accuracy >= 60 else "needs_improvement"
    
    return {
        "performance_analysis": {
            "performance_level": performance_level,
            "accuracy": accuracy,
            "strengths": ["Completed the game", "Showed persistence"] if score > 0 else ["Attempted the game"],
            "areas_for_improvement": ["Focus on accuracy", "Take your time"] if accuracy < 70 else ["Continue practicing"],
            "recommendations": ["Practice regularly", "Try similar games"] if performance_level != "excellent" else ["Great job! Try harder levels"],
            "emotional_indicators": ["Focused", "Determined"] if timeSpent > 30 else ["Quick completion"],
            "cognitive_patterns": ["Systematic approach"] if accuracy > 60 else ["Learning in progress"]
        },
        "game_type": game_type,
        "analyzed_at": datetime.now().isoformat(),
        "confidence_score": 0.6
    }

def update_user_insights(current_insights, new_analysis):
    """Update user insights based on new game analysis"""
    try:
        # This would be more sophisticated in production
        # For now, we'll append new analysis
        if 'game_analyses' not in current_insights:
            current_insights['game_analyses'] = []
        
        current_insights['game_analyses'].append(new_analysis)
        current_insights['last_updated'] = datetime.now().isoformat()
        
        return current_insights
        
    except Exception as e:
        logger.error(f"Error updating user insights: {str(e)}")
        return current_insights

def get_recommended_games(insights):
    """Get recommended games based on user insights"""
    try:
        # This would be more sophisticated in production
        # For now, we'll use simple logic
        recommendations = []
        
        if 'profile_analysis' in insights:
            profile = insights['profile_analysis']
            
            # Recommend based on concerns
            if 'anxiety' in str(profile).lower():
                recommendations.append({
                    "gameId": 2,  # Emotion Bubbles
                    "reason": "Helpful for anxiety management",
                    "priority": "high"
                })
            
            if 'depression' in str(profile).lower():
                recommendations.append({
                    "gameId": 1,  # Thought Sorter
                    "reason": "Effective for negative thought patterns",
                    "priority": "high"
                })
            
            if 'stress' in str(profile).lower():
                recommendations.append({
                    "gameId": 3,  # Mindful Garden
                    "reason": "Great for stress reduction",
                    "priority": "medium"
                })
        
        return recommendations
        
    except Exception as e:
        logger.error(f"Error getting recommended games: {str(e)}")
        return []

def get_next_recommendations(user_id):
    """Get next step recommendations based on user progress"""
    try:
        insights = ai_insights.get(user_id, {})
        
        # This would be more sophisticated in production
        return {
            "nextGames": get_recommended_games(insights),
            "suggestedFrequency": "Daily",
            "focusAreas": ["Cognitive Restructuring", "Emotion Regulation"],
            "progressTips": ["Keep practicing daily", "Focus on consistency"]
        }
        
    except Exception as e:
        logger.error(f"Error getting next recommendations: {str(e)}")
        return {"nextGames": [], "suggestedFrequency": "Daily"}

def generate_ai_game_content(game_type, user_id, difficulty, previous_content):
    """Generate AI-powered game content based on game type and user profile"""
    try:
        # Get user profile for personalized content
        user_profile = users_data.get(user_id, {}).get('onboarding', {})
        
        if game_type == 'thought-reframer':
            prompt = f"""
            Generate 5 cognitive reframing exercises for a therapy app. 
            User profile: {json.dumps(user_profile, indent=2)}
            Difficulty: {difficulty}
            
            Create negative thoughts that are realistic and relatable, covering these cognitive distortions:
            - All-or-nothing thinking
            - Mind reading
            - Catastrophizing
            - Labeling
            - Overgeneralization
            
            Format as JSON array with:
            - id: unique number
            - negativeThought: realistic negative thought
            - difficulty: {difficulty}
            - category: cognitive distortion type
            - hints: helpful hints for reframing
            
            Make thoughts age-appropriate and relatable to common life situations.
            
            {GENTLE_CONTENT_TONE}
            """
            
        elif game_type == 'thought-sorter':
            prompt = f"""
            Generate 8 thoughts for a cognitive therapy sorting game.
            User profile: {json.dumps(user_profile, indent=2)}
            Difficulty: {difficulty}
            
            Create a mix of helpful and unhelpful thoughts covering:
            - Growth mindset vs fixed mindset
            - Realistic vs unrealistic thinking
            - Constructive vs destructive patterns
            
            Format as JSON array with:
            - id: unique number
            - text: the thought to categorize
            - correct: "helpful" or "unhelpful"
            - explanation: why it's helpful/unhelpful
            - category: type of thinking pattern
            
            Make thoughts realistic and educational.
            
            {GENTLE_CONTENT_TONE}
            """
            
        elif game_type == 'emotion-bubbles':
            prompt = f"""
            Generate 6 emotion scenarios for an emotion regulation game.
            User profile: {json.dumps(user_profile, indent=2)}
            Difficulty: {difficulty}
            
            Create scenarios that trigger different emotions:
            - Joy, sadness, anger, fear, surprise, disgust
            - Include both positive and challenging situations
            
            Format as JSON array with:
            - id: unique number
            - emotion: emotion name
            - intensity: 1-10 scale
            - trigger: situation description
            - regulation_tip: helpful coping strategy
            
            Make scenarios relatable and age-appropriate.
            
            {GENTLE_CONTENT_TONE}
            """
        
        elif game_type == 'reality-detective':
            prompt = f"""
            Generate 6 evidence examination exercises for a reality testing game.
            User profile: {json.dumps(user_profile, indent=2)}
            Difficulty: {difficulty}
            
            Create scenarios with thoughts that need evidence examination:
            - Catastrophic thinking
            - Mind reading
            - Fortune telling
            - Overgeneralization
            
            Format as JSON array with:
            - id: unique number
            - thought: thought to investigate
            - category: type of cognitive distortion
            - correctEvidence: array of 2-3 evidence pieces that support or challenge the thought
            - distractors: array of 2-3 false evidence pieces
            - explanation: why certain evidence is relevant
            
            Make scenarios realistic and educational.
            
            {GENTLE_CONTENT_TONE}
            """
            
        elif game_type == 'maze-navigator':
            prompt = f"""
            Generate 6 problem-solving scenarios for a maze navigation game.
            User profile: {json.dumps(user_profile, indent=2)}
            Difficulty: {difficulty}
            
            Create problem-solving scenarios covering:
            - Social conflicts
            - Work/school challenges
            - Personal decisions
            - Stress management
            
            Format as JSON array with:
            - id: unique number
            - situation: problem description
            - obstacle: main challenge or obstacle
            - options: array of 4 solution options (one is best)
            - bestSolution: the optimal solution
            - explanation: why this solution is best
            - category: type of problem (social, work, personal, etc.)
            
            Make scenarios relatable and age-appropriate.
            
            {GENTLE_CONTENT_TONE}
            """
        
        elif game_type == 'mindful-garden':
            prompt = f"""
            Generate 3 mindfulness breathing exercises for a mindful garden game.
            User profile: {json.dumps(user_profile, indent=2)}
            Difficulty: {difficulty}
            
            Create breathing exercises with:
            - Various difficulty levels
            - Clear instructions
            - Progressive complexity
            
            Format as JSON array with:
            - id: unique number
            - name: exercise name
            - description: clear instructions
            - duration: time in seconds (45-90)
            - pattern: array of breath counts [inhale, hold, exhale, pause]
            
            Make exercises suitable for beginners to advanced.
            
            {GENTLE_CONTENT_TONE}
            """
        
        else:
            return get_fallback_game_content(game_type, difficulty)
        
        if not model:
            logger.warning("Gemini model not available, using fallback content")
            return get_fallback_game_content(game_type, difficulty)
        
        response = model.generate_content(prompt)
        ai_response = response.text
        logger.info(f"Generated {game_type} content: {len(ai_response)} characters")
        
        # Extract JSON from response
        try:
            if '```json' in ai_response:
                json_start = ai_response.find('```json') + 7
                json_end = ai_response.find('```', json_start)
                json_str = ai_response[json_start:json_end].strip()
            elif '[' in ai_response and ']' in ai_response:
                json_start = ai_response.find('[')
                json_end = ai_response.rfind(']') + 1
                json_str = ai_response[json_start:json_end]
            else:
                raise ValueError("No JSON array found in response")
            
            content = json.loads(json_str)
            logger.info(f"Successfully parsed {len(content)} {game_type} items")
            return content
            
        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing error for {game_type}: {e}")
            return get_fallback_game_content(game_type, difficulty)
        
    except Exception as e:
        logger.error(f"Error generating {game_type} content: {str(e)}")
        return get_fallback_game_content(game_type, difficulty)

def assess_user_response(game_type, user_response, original_content):
    """Assess user's game response using AI"""
    try:
        if game_type == 'thought-reframer':
            prompt = f"""
            Assess this cognitive reframing exercise response:
            
            Original negative thought: {original_content.get('negativeThought', '')}
            User's reframed thought: {user_response.get('reframedThought', '')}
            Cognitive distortion: {original_content.get('category', '')}
            
            Evaluate:
            1. How well did they address the cognitive distortion?
            2. Is the reframe realistic and balanced?
            3. Does it show growth mindset?
            4. What's the quality of the reframing?
            
            Provide:
            - score: 0-100
            - feedback: encouraging and constructive
            - strengths: what they did well
            - improvements: areas to work on
            - cognitive_insights: what this reveals about their thinking
            
            Format as JSON.
            
            {GENTLE_FEEDBACK_TONE}
            """
            
        elif game_type == 'thought-sorter':
            prompt = f"""
            Assess this thought categorization:
            
            Thought: {original_content.get('text', '')}
            User selected: {user_response.get('selectedCategory', '')}
            Correct answer: {original_content.get('correct', '')}
            
            Evaluate:
            1. Was the categorization correct?
            2. If incorrect, how close were they?
            3. What does this reveal about their thinking patterns?
            
            Provide:
            - score: 0-100
            - feedback: educational and encouraging
            - strengths: what they understood
            - improvements: areas to learn
            - cognitive_patterns: insights about their thinking
            
            Format as JSON.
            
            {GENTLE_FEEDBACK_TONE}
            """
        
        elif game_type == 'maze-navigator':
            prompt = f"""
            Assess this CBT problem-solving choice:
            
            Situation: {original_content.get('situation', '')}
            Obstacle: {original_content.get('obstacle', '')}
            Available options: {json.dumps(original_content.get('options', []), indent=2)}
            Selected option: {user_response.get('selectedSolution', '')}
            Reaction time (ms): {user_response.get('reactionTime', 0)}
            Marked optimal: {user_response.get('isAligned', False)}
            
            Evaluate:
            1. How regulating and effective is the selected option?
            2. Does it address the obstacle with compassion?
            3. Offer one gentle micro-step for future attempts.
            
            Provide:
            - score: 0-100
            - feedback: first-person, encouraging message
            - strengths
            - improvements
            - cognitive_insights
            
            {GENTLE_FEEDBACK_TONE}
            
            Format as JSON.
            """
        
        elif game_type == 'reality-detective':
            prompt = f"""
            Assess this grounding evidence selection:
            
            Thought under review: {original_content.get('thought', '')}
            Distortion category: {original_content.get('category', '')}
            Selected evidence: {json.dumps(user_response.get('selectedEvidence', []), indent=2)}
            Expected grounding evidence: {json.dumps(original_content.get('correctEvidence', []), indent=2)}
            
            Evaluate:
            1. How grounding and balanced is the selected evidence set?
            2. Which emotional regulation strengths are present?
            3. Offer a compassionate nudge toward deeper evidence gathering.
            
            Provide:
            - score: 0-100
            - feedback: first-person supportive reflection
            - strengths
            - improvements
            - cognitive_insights
            
            {GENTLE_FEEDBACK_TONE}
            
            Format as JSON.
            """
            
        elif game_type == 'emotion-bubbles':
            prompt = f"""
            Assess this emotion regulation response:
            
            Emotion scenario: {original_content.get('trigger', '')}
            User's regulation strategy: {user_response.get('strategy', '')}
            Emotion intensity: {original_content.get('intensity', 0)}
            
            Evaluate:
            1. How appropriate is the regulation strategy?
            2. Does it address the emotion effectively?
            3. Is it healthy and constructive?
            
            Provide:
            - score: 0-100
            - feedback: supportive and educational
            - strengths: what they did well
            - improvements: better strategies to try
            - emotional_insights: what this reveals about their regulation
            
            Format as JSON.
            
            {GENTLE_FEEDBACK_TONE}
            """
        
        else:
            return get_fallback_assessment(game_type, user_response)
        
        if not model:
            logger.warning("Gemini model not available for assessment")
            return get_fallback_assessment(game_type, user_response)
        
        response = model.generate_content(prompt)
        ai_response = response.text
        logger.info(f"Generated {game_type} assessment: {len(ai_response)} characters")
        
        # Extract JSON from response
        try:
            if '```json' in ai_response:
                json_start = ai_response.find('```json') + 7
                json_end = ai_response.find('```', json_start)
                json_str = ai_response[json_start:json_end].strip()
            elif '{' in ai_response and '}' in ai_response:
                json_start = ai_response.find('{')
                json_end = ai_response.rfind('}') + 1
                json_str = ai_response[json_start:json_end]
            else:
                raise ValueError("No JSON found in assessment response")
            
            assessment = json.loads(json_str)
            logger.info(f"Successfully parsed {game_type} assessment")
            return assessment
            
        except json.JSONDecodeError as e:
            logger.error(f"Assessment JSON parsing error: {e}")
            return get_fallback_assessment(game_type, user_response)
        
    except Exception as e:
        logger.error(f"Error assessing {game_type} response: {str(e)}")
        return get_fallback_assessment(game_type, user_response)

def get_fallback_game_content(game_type, difficulty):
    """Fallback content when AI is unavailable"""
    base_content = {
        'thought-reframer': [
            {
                "id": 1,
                "negativeThought": "I always mess things up",
                "difficulty": difficulty,
                "category": "all-or-nothing thinking",
                "hints": "Gently look for exceptions and be specific about the situation"
            },
            {
                "id": 2,
                "negativeThought": "Nobody likes me",
                "difficulty": difficulty,
                "category": "mind reading",
                "hints": "Notice the story your mind is telling; we can't truly know others' thoughts"
            }
        ],
        'thought-sorter': [
            {
                "id": 1,
                "text": "I can learn from this experience",
                "correct": "helpful",
                "explanation": "I can feel a growth mindset here—it leans toward learning and curiosity.",
                "category": "growth mindset"
            },
            {
                "id": 2,
                "text": "I always mess things up",
                "correct": "unhelpful",
                "explanation": "This feels all-or-nothing; everyone slips sometimes, and that's human.",
                "category": "all-or-nothing thinking"
            }
        ],
        'emotion-bubbles': [
            {
                "id": 1,
                "emotion": "Happy",
                "intensity": 7,
                "trigger": "You received great news about a promotion",
                "regulation_tip": "Savor this moment and celebrate your achievement"
            },
            {
                "id": 2,
                "emotion": "Sad",
                "intensity": 6,
                "trigger": "A close friend moved away",
                "regulation_tip": "Allow yourself to feel sad and reach out to others for support"
            }
        ],
        'reality-detective': [
            {
                "id": 1,
                "thought": "My boss is going to fire me because they didn't reply to my email",
                "category": "catastrophizing",
                "correctEvidence": ["They might be busy", "No previous performance issues", "Email might be in queue"],
                "distractors": ["They always reply quickly", "They're avoiding me", "This means the worst"],
                "explanation": "This worry jumps to the worst-case without calming evidence. Let's gather balanced clues."
            }
        ],
        'maze-navigator': [
            {
                "id": 1,
                "situation": "You have too many assignments due and feel overwhelmed",
                "obstacle": "Time management and prioritization",
                "options": ["Panic and do nothing", "Work on everything at once", "Prioritize and create a schedule", "Give up"],
                "bestSolution": "Prioritize and create a schedule",
                "explanation": "Breaking tasks into gentle steps can soften overwhelm and keep you steady.",
                "category": "stress management"
            }
        ],
        'mindful-garden': [
            {
                "id": 1,
                "name": "4-7-8 Breathing",
                "description": "Inhale for 4, hold for 7, exhale for 8",
                "duration": 60,
                "pattern": [4, 7, 8]
            }
        ]
    }
    return base_content.get(game_type, [])

def get_fallback_assessment(game_type, user_response):
    """Fallback assessment when AI is unavailable"""
    return {
        "score": 70,
        "feedback": "I'm noticing your steady effort. Let's keep nurturing this clarity together.",
        "strengths": ["You stayed curious with the exercise"],
        "improvements": ["Take an extra breath before choosing next time"],
        "cognitive_insights": ["Awareness is building each round"]
    }

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
