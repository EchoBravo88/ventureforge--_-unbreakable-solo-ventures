import React, { useState, useMemo } from 'react';
import { useVenture } from './contexts/VentureContext';
import { JournalEntry } from './types';
import { v4 as uuidv4 } from 'uuid';
import MarkdownEditor from './components/MarkdownEditor';
import { synthesizeJournalEntries, generateWitnessReport } from './services/geminiService';
import Spinner from './components/Spinner';
import { Book, PlusCircle, Tag, BrainCircuit, Eye } from 'lucide-react';

type SynthesisMode = 'synthesis' | 'witness';

const LogbookPage: React.FC = () => {
  const { journalEntries, setJournalEntries, claimedVentures, updateVentureActivity, awardPoints } = useVenture();
  const [currentEntry, setCurrentEntry] = useState<Partial<JournalEntry>>({ content: '', taggedVentureIds: [] });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [synthesis, setSynthesis] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisVentureId, setSynthesisVentureId] = useState<string>('');

  const sortedEntries = useMemo(() =>
    [...journalEntries].sort((a, b) => b.date - a.date), [journalEntries]);

  const handleSaveEntry = () => {
    if (!currentEntry.content?.trim()) return;

    if (editingId) {
      setJournalEntries(prev => prev.map(e => e.id === editingId ? { ...e, ...currentEntry } as JournalEntry : e));
      setEditingId(null);
    } else {
      const newEntry: JournalEntry = {
        id: uuidv4(),
        date: Date.now(),
        content: currentEntry.content,
        taggedVentureIds: currentEntry.taggedVentureIds || [],
      };
      setJournalEntries(prev => [newEntry, ...prev]);
      awardPoints('WRITE_LOGBOOK_ENTRY');
    }
    
    setCurrentEntry({ content: '', taggedVentureIds: [] });
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setCurrentEntry(entry);
  };

  const handleToggleTag = (ventureId: string) => {
    setCurrentEntry(prev => {
      const currentTags = prev.taggedVentureIds || [];
      const newTags = currentTags.includes(ventureId)
        ? currentTags.filter(id => id !== ventureId)
        : [...currentTags, ventureId];
      return { ...prev, taggedVentureIds: newTags };
    });
  };

  const handleSynthesize = async (mode: SynthesisMode) => {
    if (!synthesisVentureId) return;
    const venture = claimedVentures.find(v => v.id === synthesisVentureId);
    if (!venture) return;

    const relevantEntries = journalEntries.filter(e => e.taggedVentureIds.includes(synthesisVentureId));
    setIsSynthesizing(true);
    setSynthesis('');
    try {
      let result = '';
      if (mode === 'synthesis') {
        result = await synthesizeJournalEntries(relevantEntries, venture.ventureName);
      } else {
        result = await generateWitnessReport(relevantEntries, venture.ventureName);
      }
      setSynthesis(result);
      updateVentureActivity(synthesisVentureId);
    } catch (error) {
      setSynthesis("Failed to generate report. The AI may be overloaded.");
    } finally {
      setIsSynthesizing(false);
    }
  };


  return (
    <main className="p-4 sm:p-6 lg:p-8 fade-in">
      <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
        <Book size={30} className="text-accent" />
        Founder's Logbook
      </h1>
      <p className="text-secondary mb-8">A private space for your thoughts, insights, and strategic journaling.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-primary mb-4">{editingId ? 'Edit Entry' : 'New Entry'}</h2>
            <div className="space-y-4">
              <MarkdownEditor 
                value={currentEntry.content || ''}
                onChange={(value) => setCurrentEntry(prev => ({ ...prev, content: value }))}
              />
              <div>
                <h3 className="text-sm font-semibold text-secondary mb-2 flex items-center gap-2"><Tag size={16} /> Tag Ventures</h3>
                <div className="flex flex-wrap gap-2">
                  {claimedVentures.map(v => (
                    <button 
                      key={v.id}
                      onClick={() => handleToggleTag(v.id)}
                      className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${
                        currentEntry.taggedVentureIds?.includes(v.id)
                          ? 'bg-accent-secondary/20 text-accent-secondary border-accent-secondary/30'
                          : 'bg-background-tertiary text-secondary border-color hover:border-white/50'
                      }`}
                    >{v.ventureName}</button>
                  ))}
                </div>
              </div>
              <div>
                <button
                  onClick={handleSaveEntry}
                  className="bg-accent text-black font-bold py-2 px-6 rounded-md transition-colors hover:bg-accent-hover"
                >
                  {editingId ? 'Update Entry' : 'Save Entry'}
                </button>
                {editingId && <button onClick={() => { setEditingId(null); setCurrentEntry({ content: '', taggedVentureIds: [] }); }} className="ml-2 text-sm text-secondary hover:text-primary">Cancel Edit</button>}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-bold text-primary mb-4">AI Reports</h2>
              <div className="card-bg border border-color rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <select 
                    value={synthesisVentureId}
                    onChange={(e) => setSynthesisVentureId(e.target.value)}
                    className="flex-grow bg-background-primary border border-color rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-accent focus:outline-none"
                  >
                    <option value="">Select a venture to analyze...</option>
                    {claimedVentures.map(v => <option key={v.id} value={v.id}>{v.ventureName}</option>)}
                  </select>
                    <button 
                      onClick={() => handleSynthesize('synthesis')}
                      disabled={isSynthesizing || !synthesisVentureId}
                      className="flex items-center gap-2 bg-accent-secondary text-black font-bold py-2 px-4 rounded-md transition-colors hover:scale-105 disabled:bg-gray-600">
                        <BrainCircuit size={18}/>
                        {isSynthesizing ? '...' : 'Synthesize'}
                    </button>
                    <button 
                      onClick={() => handleSynthesize('witness')}
                      disabled={isSynthesizing || !synthesisVentureId}
                      className="flex items-center gap-2 bg-purple-500 text-white font-bold py-2 px-4 rounded-md transition-colors hover:bg-purple-600 disabled:bg-gray-600">
                        <Eye size={18}/>
                        {isSynthesizing ? '...' : 'Witness'}
                    </button>
                </div>
                  {isSynthesizing && <div className="flex justify-center p-4"><Spinner /></div>}
                  {synthesis && (
                      <div className="p-3 bg-background-primary rounded-md border border-color">
                          <p className="text-sm text-secondary whitespace-pre-wrap">{synthesis}</p>
                      </div>
                  )}
              </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <h2 className="text-xl font-bold text-primary mb-4">Past Entries</h2>
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
            {sortedEntries.length > 0 ? sortedEntries.map(entry => (
              <div key={entry.id} className="card-bg border border-color rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <p className="text-xs text-secondary font-semibold">{new Date(entry.date).toLocaleString()}</p>
                  <button onClick={() => handleEditEntry(entry)} className="text-xs text-secondary hover:text-primary">Edit</button>
                </div>
                <p className="text-sm text-primary mt-2 whitespace-pre-wrap">{entry.content}</p>
                {entry.taggedVentureIds.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-color flex flex-wrap gap-1">
                    {entry.taggedVentureIds.map(id => {
                      const venture = claimedVentures.find(v => v.id === id);
                      return venture ? <span key={id} className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">{venture.ventureName}</span> : null;
                    })}
                  </div>
                )}
              </div>
            )) : (
              <div className="text-center text-secondary py-16 border-2 border-dashed border-color rounded-lg">
                <p className="text-sm">No logbook entries yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default LogbookPage;
