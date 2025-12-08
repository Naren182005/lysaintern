"""
OCR Service for text extraction from images
"""
import logging
import requests
import time
from django.conf import settings

logger = logging.getLogger(__name__)


class OCRService:
    """
    Service for handling OCR operations using OCR.space API
    """
    
    def __init__(self):
        self.api_key = settings.OCR_API_KEY
        self.api_url = 'https://api.ocr.space/parse/image'
        
    def extract_text(self, image_data, language='eng', document_type='question_paper'):
        """
        Extract text from image using OCR.space API
        
        Args:
            image_data: Binary image data
            language: Language code (default: 'eng')
            document_type: Type of document ('question_paper', 'student_answer', 'model_answer')
            
        Returns:
            dict: OCR result with success status, text, and metadata
        """
        try:
            start_time = time.time()
            
            # Validate API key
            if not self.api_key:
                return {
                    'success': False,
                    'error': 'OCR API key not configured'
                }
            
            # Format API key (remove hyphens if present)
            formatted_api_key = self.api_key.replace('-', '')
            
            # Prepare form data
            form_data = {
                'apikey': formatted_api_key,
                'language': language,
                'isOverlayRequired': 'false',
                'detectOrientation': 'true',
                'OCREngine': '2',  # Use more accurate OCR engine
            }
            
            # Set file type based on document type
            if document_type == 'student_answer':
                # For handwritten text
                form_data['filetype'] = 'jpg'
            else:
                # For printed text (question papers, model answers, MCQ options)
                form_data['filetype'] = 'png'
            
            # Prepare files
            files = {
                'file': ('image.png', image_data, 'image/png')
            }
            
            logger.info('Sending request to OCR.space API...')
            
            # Make API request with timeout
            response = requests.post(
                self.api_url,
                data=form_data,
                files=files,
                timeout=60
            )
            
            processing_time = time.time() - start_time
            
            if not response.ok:
                logger.error(f'OCR API error: {response.status_code} {response.text}')
                return {
                    'success': False,
                    'error': f'OCR API error: {response.status_code}'
                }
            
            # Parse response
            result = response.json()
            
            if not result.get('IsErroredOnProcessing', True):
                # Success case
                parsed_results = result.get('ParsedResults', [])
                if parsed_results:
                    extracted_text = parsed_results[0].get('ParsedText', '')
                    
                    # Calculate confidence (if available)
                    confidence = 0
                    if 'TextOverlay' in parsed_results[0]:
                        # Extract confidence from overlay data if available
                        confidence = 85  # Default confidence for successful OCR
                    
                    logger.info(f'OCR completed successfully in {processing_time:.2f}s')
                    
                    return {
                        'success': True,
                        'text': extracted_text,
                        'confidence': confidence,
                        'processing_time': processing_time
                    }
                else:
                    return {
                        'success': False,
                        'error': 'No text found in image'
                    }
            else:
                # Error case
                error_message = result.get('ErrorMessage', ['Unknown error'])
                if isinstance(error_message, list):
                    error_message = ', '.join(error_message)
                
                logger.error(f'OCR processing error: {error_message}')
                return {
                    'success': False,
                    'error': f'OCR processing error: {error_message}'
                }
                
        except requests.exceptions.Timeout:
            logger.error('OCR API request timeout')
            return {
                'success': False,
                'error': 'OCR request timeout. Please try again.'
            }
            
        except requests.exceptions.RequestException as e:
            logger.error(f'OCR API request error: {str(e)}')
            return {
                'success': False,
                'error': 'OCR service unavailable. Please try again later.'
            }
            
        except Exception as e:
            logger.error(f'Unexpected OCR error: {str(e)}')
            return {
                'success': False,
                'error': 'Unexpected error during OCR processing'
            }
    
    def validate_api_key(self):
        """
        Validate OCR API key format
        
        Returns:
            bool: True if API key format is valid
        """
        if not self.api_key:
            return False
            
        # Remove hyphens and check length
        clean_key = self.api_key.replace('-', '')
        
        # OCR.space API keys are typically 32 characters long
        return len(clean_key) >= 20  # Allow some flexibility
    
    def get_supported_languages(self):
        """
        Get list of supported languages
        
        Returns:
            list: List of supported language codes
        """
        return [
            'eng',  # English
            'ara',  # Arabic
            'bul',  # Bulgarian
            'chs',  # Chinese (Simplified)
            'cht',  # Chinese (Traditional)
            'hrv',  # Croatian
            'cze',  # Czech
            'dan',  # Danish
            'dut',  # Dutch
            'fin',  # Finnish
            'fre',  # French
            'ger',  # German
            'gre',  # Greek
            'hun',  # Hungarian
            'kor',  # Korean
            'ita',  # Italian
            'jpn',  # Japanese
            'pol',  # Polish
            'por',  # Portuguese
            'rus',  # Russian
            'slv',  # Slovenian
            'spa',  # Spanish
            'swe',  # Swedish
            'tur',  # Turkish
        ]
