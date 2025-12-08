"""
AI Service for handling various AI model integrations
"""
import logging
import requests
import time
import json
from django.conf import settings

logger = logging.getLogger(__name__)


class AIService:
    """
    Service for handling AI model interactions (OpenAI, Groq, Together)
    """
    
    def __init__(self):
        self.openai_api_key = settings.OPENAI_API_KEY
        self.groq_api_key = settings.GROQ_API_KEY
        self.together_api_key = settings.TOGETHER_API_KEY
        
        # API endpoints
        self.openai_url = 'https://api.openai.com/v1/chat/completions'
        self.groq_url = 'https://api.groq.com/openai/v1/chat/completions'
        self.together_url = 'https://api.together.xyz/v1/chat/completions'
    
    def generate_openai_response(self, prompt, model='gpt-3.5-turbo', temperature=0.3, max_tokens=800):
        """
        Generate response using OpenAI API
        """
        try:
            if not self.openai_api_key:
                return {
                    'success': False,
                    'error': 'OpenAI API key not configured'
                }
            
            headers = {
                'Authorization': f'Bearer {self.openai_api_key}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'model': model,
                'messages': [
                    {
                        'role': 'system',
                        'content': 'You are an intelligent AI exam assistant that helps with educational content.'
                    },
                    {
                        'role': 'user',
                        'content': prompt
                    }
                ],
                'temperature': temperature,
                'max_tokens': max_tokens
            }
            
            logger.info(f'Making OpenAI API request with model: {model}')
            
            response = requests.post(
                self.openai_url,
                headers=headers,
                json=data,
                timeout=30
            )
            
            if not response.ok:
                logger.error(f'OpenAI API error: {response.status_code} {response.text}')
                return {
                    'success': False,
                    'error': f'OpenAI API error: {response.status_code}'
                }
            
            result = response.json()
            
            if 'choices' in result and result['choices']:
                generated_text = result['choices'][0]['message']['content']
                
                return {
                    'success': True,
                    'response': generated_text,
                    'usage': result.get('usage', {})
                }
            else:
                return {
                    'success': False,
                    'error': 'No response generated'
                }
                
        except requests.exceptions.Timeout:
            logger.error('OpenAI API request timeout')
            return {
                'success': False,
                'error': 'Request timeout. Please try again.'
            }
            
        except Exception as e:
            logger.error(f'OpenAI API error: {str(e)}')
            return {
                'success': False,
                'error': 'OpenAI service error'
            }
    
    def generate_groq_response(self, prompt, model='llama3-70b-8192', temperature=0.3, max_tokens=800):
        """
        Generate response using Groq API
        """
        try:
            if not self.groq_api_key:
                return {
                    'success': False,
                    'error': 'Groq API key not configured'
                }
            
            headers = {
                'Authorization': f'Bearer {self.groq_api_key}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'model': model,
                'messages': [
                    {
                        'role': 'system',
                        'content': 'You are an intelligent AI exam assistant.'
                    },
                    {
                        'role': 'user',
                        'content': prompt
                    }
                ],
                'temperature': temperature,
                'max_tokens': max_tokens
            }
            
            logger.info(f'Making Groq API request with model: {model}')
            
            response = requests.post(
                self.groq_url,
                headers=headers,
                json=data,
                timeout=30
            )
            
            if not response.ok:
                logger.error(f'Groq API error: {response.status_code} {response.text}')
                return {
                    'success': False,
                    'error': f'Groq API error: {response.status_code}'
                }
            
            result = response.json()
            
            if 'choices' in result and result['choices']:
                generated_text = result['choices'][0]['message']['content']
                
                return {
                    'success': True,
                    'response': generated_text,
                    'usage': result.get('usage', {})
                }
            else:
                return {
                    'success': False,
                    'error': 'No response generated'
                }
                
        except requests.exceptions.Timeout:
            logger.error('Groq API request timeout')
            return {
                'success': False,
                'error': 'Request timeout. Please try again.'
            }
            
        except Exception as e:
            logger.error(f'Groq API error: {str(e)}')
            return {
                'success': False,
                'error': 'Groq service error'
            }
    
    def generate_together_response(self, prompt, model='Qwen/Qwen3-235B-A22B-fp8-tput', temperature=0.1, max_tokens=100):
        """
        Generate response using Together API
        """
        try:
            if not self.together_api_key:
                return {
                    'success': False,
                    'error': 'Together API key not configured'
                }
            
            headers = {
                'Authorization': f'Bearer {self.together_api_key}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'model': model,
                'messages': [
                    {
                        'role': 'system',
                        'content': 'You are an intelligent AI exam assistant.'
                    },
                    {
                        'role': 'user',
                        'content': prompt
                    }
                ],
                'temperature': temperature,
                'max_tokens': max_tokens
            }
            
            logger.info(f'Making Together API request with model: {model}')
            
            response = requests.post(
                self.together_url,
                headers=headers,
                json=data,
                timeout=30
            )
            
            if not response.ok:
                logger.error(f'Together API error: {response.status_code} {response.text}')
                return {
                    'success': False,
                    'error': f'Together API error: {response.status_code}'
                }
            
            result = response.json()
            
            if 'choices' in result and result['choices']:
                generated_text = result['choices'][0]['message']['content']
                
                return {
                    'success': True,
                    'response': generated_text,
                    'usage': result.get('usage', {})
                }
            else:
                return {
                    'success': False,
                    'error': 'No response generated'
                }
                
        except requests.exceptions.Timeout:
            logger.error('Together API request timeout')
            return {
                'success': False,
                'error': 'Request timeout. Please try again.'
            }
            
        except Exception as e:
            logger.error(f'Together API error: {str(e)}')
            return {
                'success': False,
                'error': 'Together service error'
            }
    
    def check_internet_connectivity(self):
        """
        Check internet connectivity
        """
        try:
            response = requests.get('https://www.google.com', timeout=5)
            return response.status_code == 200
        except:
            return False
