import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { MobileLayout } from '../components/layout/MobileLayout';
import { NeoButton } from '../components/ui/NeoButton';
import { NeoCard } from '../components/ui/NeoCard';
import { colors } from '../utils/colors';
import { typography } from '../utils/typography';
import { Star } from '../types';

interface QuestionChallengeScreenProps {
  star: Star;
  stakeAmount: string;
  onChallengeComplete: (isCorrect: boolean) => void;
  onBackToMap: () => void;
}

// Pool of random questions for star challenges
const CHALLENGE_QUESTIONS = [
  {
    question: "What is the closest star to Earth?",
    options: ["Proxima Centauri", "Alpha Centauri A", "Sun", "Sirius"],
    correctAnswer: "Sun",
    hint: "It provides light and warmth to our planet every day!"
  },
  {
    question: "How many planets are in our solar system?",
    options: ["7", "8", "9", "10"],
    correctAnswer: "8",
    hint: "Pluto was reclassified in 2006."
  },
  {
    question: "What galaxy is Earth located in?",
    options: ["Andromeda", "Milky Way", "Whirlpool", "Sombrero"],
    correctAnswer: "Milky Way",
    hint: "You can see part of it as a bright band across the night sky."
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Jupiter", "Mars", "Saturn"],
    correctAnswer: "Mars",
    hint: "It's named after the Roman god of war."
  },
  {
    question: "What is the largest planet in our solar system?",
    options: ["Saturn", "Jupiter", "Neptune", "Earth"],
    correctAnswer: "Jupiter",
    hint: "It's a gas giant with a famous Great Red Spot."
  },
  {
    question: "How long does it take light from the Sun to reach Earth?",
    options: ["8 seconds", "8 minutes", "8 hours", "8 days"],
    correctAnswer: "8 minutes",
    hint: "Light travels at about 299,792,458 meters per second."
  },
  {
    question: "What is the name of Saturn's largest moon?",
    options: ["Europa", "Ganymede", "Titan", "Enceladus"],
    correctAnswer: "Titan",
    hint: "It has a thick atmosphere and lakes of liquid methane."
  },
  {
    question: "Which constellation contains the North Star?",
    options: ["Ursa Major", "Ursa Minor", "Cassiopeia", "Draco"],
    correctAnswer: "Ursa Minor",
    hint: "Also known as the Little Dipper or Little Bear."
  }
];

export const QuestionChallengeScreen: React.FC<QuestionChallengeScreenProps> = ({
  star,
  stakeAmount,
  onChallengeComplete,
  onBackToMap,
}) => {
  // Safety check for required props
  if (!star) {
    console.error('🔴 QuestionChallengeScreen: star prop is missing');
    return (
      <MobileLayout>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Error: Challenge data missing</Text>
        </View>
      </MobileLayout>
    );
  }

  if (!stakeAmount) {
    console.warn('⚠️ QuestionChallengeScreen: stakeAmount prop is missing, using default');
  }
  const [currentQuestion, setCurrentQuestion] = useState<typeof CHALLENGE_QUESTIONS[0] | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds per question
  const [isAnswered, setIsAnswered] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(0.9));

  // Select random question on component mount
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * CHALLENGE_QUESTIONS.length);
    setCurrentQuestion(CHALLENGE_QUESTIONS[randomIndex]);
    
    // Entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0 && !isAnswered) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isAnswered) {
      handleTimeUp();
    }
  }, [timeLeft, isAnswered]);

  const handleTimeUp = () => {
    setIsAnswered(true);
    Alert.alert(
      'Time\'s Up! ⏰',
      'You didn\'t answer in time. You lose your stake.',
      [
        { text: 'Back to Map', onPress: () => onChallengeComplete(false) }
      ]
    );
  };

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!currentQuestion || !selectedAnswer || isAnswered) return;

    setIsAnswered(true);
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    if (isCorrect) {
      Alert.alert(
        'Correct! 🎉',
        `Excellent! You've earned your reward and completed ${star.name}.\n\nStake: ${stakeAmount || '0.01 HBAR'}\nReward: ${parseFloat((stakeAmount || '0.01 HBAR').replace(' HBAR', '')) * 2} HBAR`,
        [
          { 
            text: 'Collect Reward', 
            onPress: () => onChallengeComplete(true) 
          }
        ]
      );
    } else {
      Alert.alert(
        'Incorrect ❌',
        `Sorry, the correct answer was "${currentQuestion.correctAnswer}". You lose your stake of ${stakeAmount || '0.01 HBAR'}.`,
        [
          { text: 'Try Another Star', onPress: () => onChallengeComplete(false) }
        ]
      );
    }
  };

  const handleUseHint = () => {
    setShowHint(true);
    Alert.alert(
      'Hint 💡', 
      currentQuestion?.hint || 'No hint available for this question.',
      [{ text: 'Got it!' }]
    );
  };

  const formatTime = (seconds: number) => {
    return `0:${seconds.toString().padStart(2, '0')}`;
  };

  if (!currentQuestion) {
    return (
      <MobileLayout>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading challenge...</Text>
        </View>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <Animated.View 
        style={[
          styles.container,
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.starInfo}>
            <Text style={styles.starEmoji}>⭐</Text>
            <View>
              <Text style={styles.starName}>{star.name}</Text>
              <Text style={styles.difficulty}>
                {(star.difficulty || 'BEGINNER').toUpperCase()} • Staked: {stakeAmount || '0.01 HBAR'}
              </Text>
            </View>
          </View>
        </View>

        {/* Timer */}
        <NeoCard style={[
          styles.timerCard,
          { backgroundColor: timeLeft < 10 ? colors.destructive : colors.warning }
        ]}>
          <Text style={styles.timerText}>
            ⏰ {formatTime(timeLeft)}
          </Text>
          <Text style={styles.timerSubtext}>
            Answer quickly to win double your stake!
          </Text>
        </NeoCard>

        {/* Question */}
        <NeoCard style={styles.questionCard}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
          
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedAnswer === option && styles.selectedOption,
                  isAnswered && styles.disabledOption,
                ]}
                onPress={() => handleAnswerSelect(option)}
                disabled={isAnswered}
              >
                <Text style={[
                  styles.optionText,
                  selectedAnswer === option && styles.selectedOptionText,
                ]}>
                  {String.fromCharCode(65 + index)}. {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </NeoCard>

        {/* Hint Section */}
        {!showHint && !isAnswered && (
          <NeoButton
            title="💡 Need a Hint?"
            onPress={handleUseHint}
            variant="outline"
            style={styles.hintButton}
          />
        )}

        {showHint && (
          <NeoCard style={styles.hintCard}>
            <Text style={styles.hintTitle}>💡 Hint</Text>
            <Text style={styles.hintText}>{currentQuestion.hint}</Text>
          </NeoCard>
        )}

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <NeoButton
            title={isAnswered ? "Answer Submitted" : "Submit Answer"}
            onPress={handleSubmitAnswer}
            variant="electric"
            size="large"
            disabled={!selectedAnswer || isAnswered}
            style={styles.submitButton}
          />

          <NeoButton
            title="🏃‍♂️ Give Up & Lose Stake"
            onPress={() => {
              Alert.alert(
                'Give Up?',
                'Are you sure? You will lose your staked amount.',
                [
                  { text: 'Keep Playing', style: 'cancel' },
                  { text: 'Give Up', onPress: () => onChallengeComplete(false), style: 'destructive' }
                ]
              );
            }}
            variant="outline"
            style={[styles.giveUpButton, { borderColor: colors.destructive }]}
          />
        </View>

        {/* Stakes Info */}
        <NeoCard style={styles.stakesInfo}>
          <View style={styles.stakesRow}>
            <Text style={styles.stakesLabel}>Your Stake:</Text>
            <Text style={styles.stakesValue}>{stakeAmount || '0.01 HBAR'}</Text>
          </View>
          <View style={styles.stakesRow}>
            <Text style={styles.stakesLabel}>Potential Reward:</Text>
            <Text style={[styles.stakesValue, { color: colors.success }]}>
              {parseFloat((stakeAmount || '0.01 HBAR').replace(' HBAR', '')) * 2} HBAR
            </Text>
          </View>
        </NeoCard>
      </Animated.View>
    </MobileLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.mutedForeground,
  },
  header: {
    marginBottom: 20,
  },
  starInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  starEmoji: {
    fontSize: 40,
    marginRight: 16,
  },
  starName: {
    ...typography.brutalMedium,
    color: colors.foreground,
    marginBottom: 4,
  },
  difficulty: {
    ...typography.caption,
    color: colors.mutedForeground,
    fontWeight: '600',
  },
  timerCard: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
  },
  timerText: {
    ...typography.brutalLarge,
    color: colors.primaryForeground,
    marginBottom: 4,
  },
  timerSubtext: {
    ...typography.caption,
    color: colors.primaryForeground,
    opacity: 0.9,
  },
  questionCard: {
    marginBottom: 24,
  },
  questionText: {
    ...typography.brutalMedium,
    color: colors.foreground,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 28,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  selectedOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  disabledOption: {
    opacity: 0.7,
  },
  optionText: {
    ...typography.body,
    color: colors.foreground,
    fontWeight: '600',
  },
  selectedOptionText: {
    color: colors.primaryForeground,
  },
  hintButton: {
    marginBottom: 20,
  },
  hintCard: {
    backgroundColor: colors.info + '30',
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: colors.info,
  },
  hintTitle: {
    ...typography.brutalSmall,
    color: colors.foreground,
    marginBottom: 8,
  },
  hintText: {
    ...typography.body,
    color: colors.foreground,
    lineHeight: 20,
  },
  actionContainer: {
    gap: 12,
    marginBottom: 20,
  },
  submitButton: {
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  giveUpButton: {
    borderColor: colors.mutedForeground,
  },
  stakesInfo: {
    backgroundColor: colors.muted,
    padding: 16,
    marginBottom: 20,
  },
  stakesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stakesLabel: {
    ...typography.body,
    color: colors.mutedForeground,
  },
  stakesValue: {
    ...typography.body,
    color: colors.foreground,
    fontWeight: '700',
  },
});
