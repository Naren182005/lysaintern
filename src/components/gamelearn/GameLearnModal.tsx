import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import GameLearnContent from "./GameLearnContent";

interface GameLearnModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GameLearnModal: React.FC<GameLearnModalProps> = ({ isOpen, onClose }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 bg-clip-text text-transparent">
            GameLearn - Interactive Learning Platform
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6">
          <GameLearnContent />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GameLearnModal;
