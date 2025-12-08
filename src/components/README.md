# Components Directory Structure

This directory contains all React components organized into logical subdirectories for better maintainability and navigation.

## 📁 Folder Structure

### 🎯 MCQ Components (`mcq/`)
Components related to Multiple Choice Question functionality:
- `MCQEvaluationForm.tsx` - Form for MCQ evaluation
- `MCQEvaluationTest.tsx` - MCQ evaluation testing component
- `MCQOptionsScanner.tsx` - Scanner for MCQ options
- `OnlineMCQTest.tsx` - Main online MCQ test interface
- `QuestionNavigationBox.tsx` - Navigation between questions
- `DifficultySelector.tsx` - Difficulty level selector (Easy/Medium/Hard)
- `NumberedMCQAnswerEntry.tsx` - Numbered answer entry component

### 📝 Evaluation Components (`evaluation/`)
Components for answer evaluation and scanning:
- `EvaluationForm.tsx` - Main evaluation form
- `EvaluationDemo.tsx` - Evaluation demonstration
- `QuestionPaperScanner.tsx` - Scanner for question papers
- `ModelAnswerScanner.tsx` - Scanner for model answers
- `ManualAnswerEntry.tsx` - Manual answer entry interface
- `ResultsDisplay.tsx` - Display evaluation results
- `TestResults.tsx` - Test results component
- `QuestionPaperSection.tsx` - Question paper section
- `StudentAnswerSection.tsx` - Student answer section
- `QuestionTypeToggle.tsx` - Toggle between question types

### 📋 Form Components (`forms/`)
Reusable form components:
- `DomainSelection.tsx` - Domain selection form
- `SubjectSelection.tsx` - Subject selection form

### 🧭 Navigation Components (`navigation/`)
Navigation and routing components:
- `MainNavigation.tsx` - Main navigation bar
- `OnlineOfflineToggle.tsx` - Toggle between online/offline modes
- `OfflineModeButton.tsx` - Offline mode button
- `StepNavigation.tsx` - Step-by-step navigation

### 🏗️ Layout Components (`layout/`)
Layout and structural components:
- `Layout.tsx` - Main application layout
- `ErrorBoundary.tsx` - Error boundary wrapper
- `ModelStatusIndicator.tsx` - Model status indicator

### 🔐 Authentication Components (`auth/`)
Authentication-related components:
- `GoogleLoginButton.tsx` - Google login integration

### 📊 Analysis Components (`analysis/`)
Components for analysis and statistics:
- `HandwritingAnalysis.tsx` - Handwriting analysis
- `HandwritingStatistics.tsx` - Handwriting statistics display

### 📷 Camera Components (`camera/`)
Camera and scanning components:
- `ScanCamera.tsx` - Main camera scanning component
- `CameraControls.tsx` - Camera control interface
- `CameraView.tsx` - Camera view component

### 🎨 UI Components (`ui/`)
Reusable UI components (shadcn/ui + custom):
- All shadcn/ui components (button, card, input, etc.)
- `ClearHistoryDialog.tsx` - Clear history dialog
- `accessible-toast.tsx` - Accessible toast notifications

## 📦 Index Files

Each folder contains an `index.ts` file that exports all components from that folder, enabling cleaner imports:

```typescript
// Instead of:
import MCQEvaluationForm from '@/components/mcq/MCQEvaluationForm';
import OnlineMCQTest from '@/components/mcq/OnlineMCQTest';

// You can use:
import { MCQEvaluationForm, OnlineMCQTest } from '@/components/mcq';
```

## 🚀 Usage Examples

### Importing Components

```typescript
// Individual imports
import Layout from '@/components/layout/Layout';
import { OnlineMCQTest } from '@/components/mcq';
import { EvaluationForm } from '@/components/evaluation';

// Multiple imports from same folder
import { 
  DomainSelection, 
  SubjectSelection 
} from '@/components/forms';
```

### Adding New Components

When adding new components, place them in the appropriate folder:

1. **MCQ-related**: Add to `mcq/` folder
2. **Evaluation-related**: Add to `evaluation/` folder
3. **Form components**: Add to `forms/` folder
4. **Navigation**: Add to `navigation/` folder
5. **Layout/Structure**: Add to `layout/` folder
6. **UI components**: Add to `ui/` folder

Don't forget to update the corresponding `index.ts` file!

## 🔧 Benefits

- **Better Organization**: Components are grouped by functionality
- **Easier Navigation**: Clear folder structure makes finding components simple
- **Maintainability**: Related components are co-located
- **Scalability**: Easy to add new components in the right place
- **Clean Imports**: Index files enable cleaner import statements
- **Team Collaboration**: Clear structure helps team members understand the codebase

## 📝 Notes

- All components maintain their existing functionality
- Import paths have been updated throughout the codebase
- The folder structure follows React best practices
- Each folder has a clear, single responsibility
