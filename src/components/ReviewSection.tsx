
'use client';

import React, { useState } from 'react';
import { Star, MessageSquare, User, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface ReviewSectionProps {
  productId: string;
}

export default function ReviewSection({ productId }: ReviewSectionProps) {
  const { toast } = useToast();
  const db = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [formData, setFormData] = useState({
    userName: '',
    comment: ''
  });

  const reviewsRef = useMemoFirebase(() => collection(db, 'products', productId, 'reviews'), [db, productId]);
  const { data: reviews, isLoading } = useCollection(reviewsRef);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.userName || !formData.comment) {
      toast({ variant: "destructive", title: "Information Missing", description: "Please provide your name and comment." });
      return;
    }

    setIsSubmitting(true);
    const reviewId = crypto.randomUUID();
    const reviewRef = doc(db, 'products', productId, 'reviews', reviewId);

    const reviewData = {
      id: reviewId,
      productId,
      userName: formData.userName,
      rating,
      comment: formData.comment,
      createdAt: new Date().toISOString()
    };

    setDocumentNonBlocking(reviewRef, reviewData, { merge: true });

    setTimeout(() => {
      setIsSubmitting(false);
      setFormData({ userName: '', comment: '' });
      setRating(5);
      toast({ title: "Review Submitted", description: "Thank you for your valuable feedback!" });
    }, 1000);
  };

  const averageRating = reviews && reviews.length > 0 
    ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length 
    : 0;

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-8">
        <div>
          <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
            <MessageSquare className="text-primary" /> Customer <span className="text-primary">Reviews</span>
          </h3>
          <p className="text-muted-foreground text-sm font-medium mt-1">What our clients say about this hardware.</p>
        </div>
        
        {reviews && reviews.length > 0 && (
          <div className="bg-primary/5 p-6 rounded-[1.5rem] border border-primary/10 flex items-center gap-6">
            <div className="text-center">
              <p className="text-3xl font-black text-primary leading-none mb-1">{averageRating.toFixed(1)}</p>
              <div className="flex items-center gap-0.5 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-3 h-3 ${star <= Math.round(averageRating) ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} 
                  />
                ))}
              </div>
            </div>
            <div className="h-10 w-px bg-primary/10"></div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Reviews</p>
              <p className="text-lg font-black">{reviews.length} Verified</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <div className="sticky top-24">
            <div className="bg-card border border-border p-8 rounded-[2rem] shadow-sm">
              <h4 className="text-lg font-black uppercase mb-6">Leave Feedback</h4>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rate this product</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="transition-all hover:scale-110"
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onClick={() => setRating(star)}
                      >
                        <Star 
                          className={`w-8 h-8 ${(hoveredRating || rating) >= star ? 'fill-primary text-primary' : 'text-muted-foreground/20'}`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Display Name</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Your Name" 
                      className="h-12 pl-12 rounded-xl" 
                      value={formData.userName}
                      onChange={(e) => setFormData({...formData, userName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Comment</Label>
                  <Textarea 
                    placeholder="Share your experience..." 
                    className="min-h-[120px] rounded-xl" 
                    value={formData.comment}
                    onChange={(e) => setFormData({...formData, comment: e.target.value})}
                  />
                </div>

                <Button 
                  disabled={isSubmitting}
                  className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-primary/20"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                  Post Review
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="space-y-6">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-[2rem]" />
                ))}
              </div>
            ) : reviews && reviews.length > 0 ? (
              reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((review) => (
                <div key={review.id} className="bg-muted/10 border border-border p-8 rounded-[2rem] hover:border-primary/20 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <h5 className="font-black text-sm uppercase tracking-tight">{review.userName}</h5>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          {format(new Date(review.createdAt), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-primary text-primary' : 'text-muted-foreground/20'}`} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm font-medium leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-muted/5 rounded-[2.5rem] border border-dashed border-border">
                <MessageSquare className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <h5 className="font-black uppercase tracking-tight text-muted-foreground">No reviews yet</h5>
                <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest mt-1">Be the first to share your experience!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
