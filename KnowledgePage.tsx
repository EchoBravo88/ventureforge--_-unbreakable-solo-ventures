
import React, { useState, useMemo } from 'react';
import { KNOWLEDGE_BASE_ARTICLES, KBArticle } from './data/KnowledgeBase';
import { askKnowledgeBase } from './services/geminiService';
import Spinner from './components/Spinner';
import { HelpCircle, Search, BrainCircuit } from 'lucide-react';

const SafeMarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    // This simple renderer handles paragraphs (double newlines) and bold text (**text**).
    const paragraphs = text.trim().split(/\n\s*\n/);
    return (
        <>
            {paragraphs.map((paragraph, index) => (
                <p key={index}>
                    {paragraph.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={i}>{part.slice(2, -2)}</strong>;
                        }
                        return part;
                    })}
                </p>
            ))}
        </>
    );
};

const KnowledgePage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedArticle, setSelectedArticle] = useState<KBArticle | null>(KNOWLEDGE_BASE_ARTICLES[0]);
    const [askTerm, setAskTerm] = useState('');
    const [askAnswer, setAskAnswer] = useState('');
    const [isAsking, setIsAsking] = useState(false);

    const categories = useMemo(() => 
        [...new Set(KNOWLEDGE_BASE_ARTICLES.map(a => a.category))]
    , []);

    const filteredArticles = useMemo(() => 
        KNOWLEDGE_BASE_ARTICLES.filter(a => 
            a.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            a.content.toLowerCase().includes(searchTerm.toLowerCase())
        )
    , [searchTerm]);

    const handleAsk = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!askTerm.trim()) return;
        setIsAsking(true);
        setAskAnswer('');
        try {
            const context = KNOWLEDGE_BASE_ARTICLES.map(a => `Title: ${a.title}\nContent: ${a.content}`).join('\n\n');
            const answer = await askKnowledgeBase(askTerm, context);
            setAskAnswer(answer);
        } catch (error) {
            setAskAnswer("Sorry, I encountered an error trying to answer your question.");
        } finally {
            setIsAsking(false);
        }
    };

    return (
        <main className="p-4 sm:p-6 lg:p-8 fade-in h-full flex flex-col">
            <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
                <HelpCircle size={30} className="text-accent"/>
                Ω Knowledge Base
            </h1>
            <p className="text-secondary mb-8">Demystifying the concepts behind the VentureForge engine.</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-grow">
                {/* Left Panel: Navigation & Search */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary"/>
                        <input 
                            type="text" 
                            placeholder="Search articles..." 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-background-secondary border border-color rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-accent focus:outline-none" 
                        />
                    </div>
                    <div className="card-bg border border-color rounded-lg p-4 flex-grow">
                        <h3 className="font-bold text-lg mb-4">Categories</h3>
                        <div className="space-y-2">
                        {(searchTerm ? [{ category: 'Search Results', articles: filteredArticles }] : categories.map(c => ({ category: c, articles: KNOWLEDGE_BASE_ARTICLES.filter(a => a.category === c) }))).map(({ category, articles }) => (
                            <div key={category}>
                                <h4 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-2">{category}</h4>
                                <ul className="space-y-1">
                                    {articles.map(article => (
                                        <li key={article.id}>
                                            <button 
                                                onClick={() => setSelectedArticle(article)}
                                                className={`w-full text-left text-sm p-2 rounded ${selectedArticle?.id === article.id ? 'bg-accent/10 text-accent' : 'text-primary hover:bg-white/5'}`}
                                            >
                                                {article.title}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                        </div>
                    </div>
                </div>

                {/* Right Panel: Article Viewer & Ask Ω */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="card-bg border border-color rounded-lg p-6 flex-grow">
                        {selectedArticle ? (
                             <div>
                                <h2 className="text-2xl font-bold text-primary mb-1">{selectedArticle.title}</h2>
                                <p className="text-sm font-semibold text-accent-secondary mb-4">{selectedArticle.category}</p>
                                <div className="prose prose-sm max-w-none">
                                    <SafeMarkdownRenderer text={selectedArticle.content} />
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-secondary py-16">Select an article to read</div>
                        )}
                    </div>
                    <div className="card-bg border border-color rounded-lg p-6">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                           <BrainCircuit size={20} className="text-accent" />
                           Ask Ω
                        </h3>
                        <form onSubmit={handleAsk} className="flex gap-2">
                           <input
                                type="text"
                                value={askTerm}
                                onChange={e => setAskTerm(e.target.value)}
                                placeholder="Ask a question about a concept..."
                                className="flex-grow bg-background-primary border border-color rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-accent focus:outline-none"
                           />
                           <button type="submit" disabled={isAsking} className="bg-accent text-black font-bold py-2 px-4 rounded-md transition-colors hover:bg-accent-hover disabled:bg-gray-600">
                                {isAsking ? <Spinner/> : 'Ask'}
                           </button>
                        </form>
                        {askAnswer && (
                            <div className="mt-4 p-3 bg-background-primary border border-color rounded-md">
                                <p className="text-sm text-secondary whitespace-pre-wrap">{askAnswer}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
};

export default KnowledgePage;