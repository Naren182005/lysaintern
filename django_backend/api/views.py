"""
API Views for Grade Scan Scribe AI
"""
import json
import logging
import requests
import time
from io import BytesIO
from PIL import Image

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework import status

from .services.ocr_service import OCRService
from .services.ai_service import AIService
from .services.evaluation_service import EvaluationService
from .utils.image_utils import process_image_for_ocr
from .utils.text_utils import post_process_ocr_text

logger = logging.getLogger(__name__)

# Initialize services
ocr_service = OCRService()
ai_service = AIService()
evaluation_service = EvaluationService()


@api_view(['GET'])
def connectivity_check(request):
    """
    Connectivity check endpoint
    """
    return Response({'connected': True})


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def ocr_endpoint(request):
    """
    OCR API endpoint - processes uploaded images and extracts text
    """
    try:
        logger.info('OCR request received')
        
        # Check if file is provided
        if 'file' not in request.FILES:
            return Response(
                {'success': False, 'error': 'No image file provided'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        uploaded_file = request.FILES['file']
        
        # Extract parameters
        language = request.data.get('language', 'eng')
        is_model_answer = request.data.get('isModelAnswer', 'false').lower() == 'true'
        is_student_answer = request.data.get('isStudentAnswer', 'false').lower() == 'true'
        is_question_paper = not is_model_answer and not is_student_answer
        
        document_type = 'model_answer' if is_model_answer else 'student_answer' if is_student_answer else 'question_paper'
        logger.info(f'Processing {document_type} image')
        
        # Process the image
        try:
            # Read image data
            image_data = uploaded_file.read()
            
            # Process image for better OCR
            processed_image = process_image_for_ocr(image_data, document_type)
            
            # Perform OCR
            ocr_result = ocr_service.extract_text(
                processed_image, 
                language=language,
                document_type=document_type
            )
            
            if not ocr_result['success']:
                return Response(
                    {'success': False, 'error': ocr_result['error']},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
            # Post-process the extracted text
            raw_text = ocr_result['text']
            processed_text = post_process_ocr_text(raw_text, document_type)
            
            logger.info(f'OCR completed successfully. Extracted {len(processed_text)} characters')
            
            return Response({
                'success': True,
                'text': processed_text,
                'confidence': ocr_result.get('confidence', 0),
                'processing_time': ocr_result.get('processing_time', 0)
            })
            
        except Exception as e:
            logger.error(f'Error processing image: {str(e)}')
            return Response(
                {'success': False, 'error': f'Error processing image: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
            
    except Exception as e:
        logger.error(f'OCR endpoint error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def openai_endpoint(request):
    """
    OpenAI API endpoint
    """
    try:
        logger.info('OpenAI API request received')
        
        # Extract request data
        data = request.data
        prompt = data.get('prompt', '')
        model = data.get('model', 'gpt-3.5-turbo')
        temperature = data.get('temperature', 0.3)
        max_tokens = data.get('max_tokens', 800)
        
        if not prompt:
            return Response(
                {'success': False, 'error': 'No prompt provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Generate response using AI service
        result = ai_service.generate_openai_response(
            prompt=prompt,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        if not result['success']:
            return Response(
                {'success': False, 'error': result['error']},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        return Response({
            'success': True,
            'response': result['response'],
            'model': model,
            'usage': result.get('usage', {})
        })
        
    except Exception as e:
        logger.error(f'OpenAI endpoint error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def groq_endpoint(request):
    """
    Groq API endpoint
    """
    try:
        logger.info('Groq API request received')
        
        data = request.data
        prompt = data.get('prompt', '')
        model = data.get('model', 'llama3-70b-8192')
        temperature = data.get('temperature', 0.3)
        max_tokens = data.get('max_tokens', 800)
        
        if not prompt:
            return Response(
                {'success': False, 'error': 'No prompt provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        result = ai_service.generate_groq_response(
            prompt=prompt,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        if not result['success']:
            return Response(
                {'success': False, 'error': result['error']},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        return Response({
            'success': True,
            'response': result['response'],
            'model': model,
            'usage': result.get('usage', {})
        })
        
    except Exception as e:
        logger.error(f'Groq endpoint error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def together_endpoint(request):
    """
    Together API endpoint
    """
    try:
        logger.info('Together API request received')
        
        data = request.data
        prompt = data.get('prompt', '')
        model = data.get('model', 'Qwen/Qwen3-235B-A22B-fp8-tput')
        temperature = data.get('temperature', 0.1)
        max_tokens = data.get('max_tokens', 100)
        
        if not prompt:
            return Response(
                {'success': False, 'error': 'No prompt provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        result = ai_service.generate_together_response(
            prompt=prompt,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        if not result['success']:
            return Response(
                {'success': False, 'error': result['error']},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        return Response({
            'success': True,
            'response': result['response'],
            'model': model,
            'usage': result.get('usage', {})
        })
        
    except Exception as e:
        logger.error(f'Together endpoint error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def huggingface_endpoint(request):
    """
    HuggingFace compatibility endpoint (redirects to Groq)
    """
    try:
        logger.info('HuggingFace compatibility request received (redirecting to Groq)')
        
        data = request.data
        inputs = data.get('inputs', '')
        
        # Convert to Groq format
        groq_data = {
            'prompt': inputs,
            'model': 'llama3-70b-8192',
            'temperature': 0.3,
            'max_tokens': 800
        }
        
        # Forward to Groq endpoint
        request.data = groq_data
        return groq_endpoint(request)
        
    except Exception as e:
        logger.error(f'HuggingFace endpoint error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def model_endpoint(request):
    """
    Model endpoint (compatibility with existing frontend)
    """
    try:
        logger.info('Model endpoint request received')
        
        # Forward to OpenAI endpoint by default
        return openai_endpoint(request)
        
    except Exception as e:
        logger.error(f'Model endpoint error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def evaluate_answer(request):
    """
    Evaluate answer endpoint - compares student answer with model answer
    """
    try:
        logger.info('Evaluate answer request received')
        
        data = request.data
        
        # Support two request formats
        if 'questionKeywords' in data and 'answerText' in data:
            # Format 1: keyword-based evaluation
            question_keywords = data['questionKeywords']
            answer_text = data['answerText']
            
            result = evaluation_service.evaluate_by_keywords(
                keywords=question_keywords,
                answer_text=answer_text
            )
            
        elif 'modelAnswer' in data and 'studentAnswer' in data:
            # Format 2: model answer comparison
            model_answer = data['modelAnswer']
            student_answer = data['studentAnswer']
            
            result = evaluation_service.evaluate_by_comparison(
                model_answer=model_answer,
                student_answer=student_answer
            )
            
        else:
            return Response(
                {'success': False, 'error': 'Invalid request format'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response({
            'success': True,
            'evaluation': result
        })
        
    except Exception as e:
        logger.error(f'Evaluate answer error: {str(e)}')
        return Response(
            {'success': False, 'error': 'Internal server error'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
