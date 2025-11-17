
import React, { useState, useRef } from 'react';
import { Bold, Italic, List } from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ value, onChange, placeholder }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyFormat = (format: 'bold' | 'italic' | 'list') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    let newText = '';

    switch (format) {
      case 'bold':
        newText = `**${selectedText}**`;
        break;
      case 'italic':
        newText = `*${selectedText}*`;
        break;
      case 'list':
        newText = `\n- ${selectedText}`;
        break;
    }

    const updatedValue = value.substring(0, start) + newText + value.substring(end);
    onChange(updatedValue);
  };

  return (
    <div className="border border-color rounded-lg card-bg">
      <div className="flex items-center p-2 border-b border-color">
        <button onClick={() => applyFormat('bold')} className="p-2 text-secondary hover:text-primary hover:bg-white/5 rounded"><Bold size={16} /></button>
        <button onClick={() => applyFormat('italic')} className="p-2 text-secondary hover:text-primary hover:bg-white/5 rounded"><Italic size={16} /></button>
        <button onClick={() => applyFormat('list')} className="p-2 text-secondary hover:text-primary hover:bg-white/5 rounded"><List size={16} /></button>
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "Start writing your thoughts..."}
        className="w-full h-64 p-3 bg-transparent text-primary focus:outline-none resize-y"
      />
    </div>
  );
};

export default MarkdownEditor;