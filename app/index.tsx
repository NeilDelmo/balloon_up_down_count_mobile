import { View, Text, Pressable, StyleSheet, Dimensions } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Cloud ───────────────────────────────────────────
function Cloud({ style, speed = 3000 }) {
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withRepeat(
      withSequence(
        withTiming(15, { duration: speed, easing: Easing.inOut(Easing.ease) }),
        withTiming(-15, { duration: speed, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Animated.View style={[styles.cloud, style, anim]}>
      <View style={[styles.puff, { width: 50, height: 35 }]} />
      <View style={[styles.puff, { width: 65, height: 45, marginLeft: -20, marginTop: -12 }]} />
      <View style={[styles.puff, { width: 45, height: 32, marginLeft: -15, marginTop: -8 }]} />
    </Animated.View>
  );
}

//app
export default function Counter() {
  const [count, setCount] = useState(100);
  const [popped, setPopped] = useState(false);

    const worldY = useSharedValue(300);
  const balloonScale = useSharedValue(1);
  const wobble = useSharedValue(0);
  const plusScale = useSharedValue(1);
  const minusScale = useSharedValue(1);

  // gentle wobble
  useEffect(() => {
    wobble.value = withRepeat(
      withSequence(
        withTiming(4, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-4, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);


   const goUp = () => {
    if (popped) return;
    countRef.current += 1;       
    const next = countRef.current;
    setCount(next);
    worldY.value = withSpring(next * 3, { damping: 10, stiffness: 70 });
    balloonScale.value = withSequence(withTiming(1.12, { duration: 100 }), withSpring(1));
  };

  const goDown = () => {
    if (popped) return;
    countRef.current -= 1;
    const next = countRef.current;
    setCount(next);
    worldY.value = withSpring(next * 3, { damping: 10, stiffness: 70 });
    balloonScale.value = withSequence(withTiming(0.88, { duration: 100 }), withSpring(1));
  };

  const pop = () => {
    if (popped) return;
    setPopped(true);
    balloonScale.value = withSequence(
      
      withTiming(1.5, { duration: 80 }),
      withTiming(0, { duration: 180 })
    );
    setTimeout(() => {
      countRef.current = 100;
      setCount(100);
      setPopped(false);
      worldY.value = withSpring(300, { damping: 10 });
      balloonScale.value = withDelay(150, withSpring(1, { damping: 6 }));
    }, 400);
  };
  const intervalRef = useRef(null);
    const countRef = useRef(100);
  const startCounting = (direction) => {
    if (popped) return;
    if(intervalRef.current) clearInterval (intervalRef.current);

    if(direction === 'up') goUp();
    else goDown();

    intervalRef.current = setInterval (() => {
      if(direction === 'up') goUp();
      else goDown();
    }, 100); //speed of the count change when button is held
  }
  const stopCounting = () => {
    if (intervalRef.current) {
      clearInterval (intervalRef.current);
      intervalRef.current = null;
    }
  }
    useEffect(() => {
    return () => stopCounting();
  }, []);

  //animated styles
  const balloonAnim = useAnimatedStyle(() => ({
    transform: [
      { scale: balloonScale.value },
      { rotate: `${wobble.value}deg` },
    ],
    
  }));
  const worldAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: worldY.value }],
  }));  

  const plusAnim = useAnimatedStyle(() => ({ transform: [{ scale: plusScale.value }] }));
  const minusAnim = useAnimatedStyle(() => ({ transform: [{ scale: minusScale.value }] }));

  // color change based on count
  const color = count >= 200 ? '#7C4DFF'
            : count >= 150 ? '#2979FF'
            : count >= 100 ? '#00E676'
            : count >= 50  ? '#FFD600'
            : count <= -50 ? '#546E7A'
            : count <= -10 ? '#37474F'
            : count < 0    ? '#90A4AE' 
            :               '#FF5252'; 

  const knotColor = count >= 200 ? '#6200EA'
               : count >= 150 ? '#2962FF'
               : count >= 100 ? '#00C853'
               : count >= 50  ? '#FFAB00'
               : count <= -50 ? '#455A64'
               : count <= -10 ? '#263238' 
               : count < 0    ? '#78909C'
               :               '#D32F2F';

  const bgColors = count < 0 
    ? ['#4A0000', '#8B0000', '#FF4500'] 
    : ['#4FC3F7', '#B3E5FC', '#FFF9C4'];
return (
    <View style={[styles.container, { backgroundColor: count < 0 ? '#4A0000' : '#4FC3F7' }]}>
      
      {/* --- MOVING WORLD --- */}
      <Animated.View style={worldAnim}>
        <LinearGradient
          colors={bgColors}
          style={styles.bgGradient}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        >
          {/* clouds */}
          <Cloud style={{ top: 50, left: 20 }} speed={4000} />
          <Cloud style={{ top: 140, right: 25 }} speed={3500} />
          <Cloud style={{ top: 260, left: -15 }} speed={4500} />
          <Cloud style={{ top: 390, right: -10 }} speed={3800} />

          {/* ground (this will scroll down and disappear!) */}
          <View style={styles.ground} />
        </LinearGradient>
      </Animated.View>

      {/* --- FIXED BALLOON (Always centered) --- */}
      <View style={styles.balloonArea}>
        <Animated.View style={balloonAnim}>
          <View style={[styles.balloonBody, { backgroundColor: color }]}>
            <View style={styles.shine} />
            <Text style={styles.countText}>{count}</Text>
          </View>
          <View style={[styles.knot, { backgroundColor: knotColor }]} />
          <View style={styles.string} />
        </Animated.View>
      </View>

      {/* --- FIXED CONTROLS --- */}
      <View style={styles.controls}>
        <Animated.View style={minusAnim}>
          <Pressable
            style={[styles.btn, styles.minusBtn]}
            onPressIn={() => { 
              minusScale.value = withTiming(0.85, { duration: 80 }); 
              startCounting('down'); 
            }}
            onPressOut={() => { 
              minusScale.value = withSpring(1); 
              stopCounting(); 
            }}
          >
            <Text style={styles.btnIcon}>−</Text>
          </Pressable>  
        </Animated.View>

        <Pressable style={styles.popBtn} onPress={pop}>
          <Text style={styles.popText}>💥 POP</Text>
        </Pressable>

        <Animated.View style={plusAnim}>
          <Pressable
            style={[styles.btn, styles.plusBtn]}
            onPressIn={() => { 
              plusScale.value = withTiming(0.85, { duration: 80 }); 
              startCounting('up'); 
            }}
            onPressOut={() => { 
              plusScale.value = withSpring(1); 
              stopCounting(); 
            }}
          >
            <Text style={styles.btnIcon}>+</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  bgGradient: { flex: 1 },

  // clouds
  cloud: { position: 'absolute', flexDirection: 'row', alignItems: 'center', opacity: 0.85 },
  puff: { backgroundColor: '#fff', borderRadius: 20 },

  // balloon
  balloonArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  balloonBody: {
    width: 130,
    height: 160,
    borderRadius: 65,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 10,
  },
  shine: {
    position: 'absolute',
    top: 28,
    left: 22,
    width: 28,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 14,
    transform: [{ rotate: '-20deg' }],
  },
  countText: {
    fontSize: 52,
    fontWeight: '800',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 1, height: 2 },
  },
  knot: {
    width: 16,
    height: 16,
    alignSelf: 'center',
    marginTop: -8,
    transform: [{ rotate: '45deg' }],
  },
  string: {
    width: 2,
    height: 90,
    backgroundColor: '#aaa',
    alignSelf: 'center',
  },

  // ground
  ground: {
    height: 110,
    backgroundColor: '#66BB6A',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },

  // controls
  controls: {
    position: 'absolute',
    bottom: 25,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  btn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  minusBtn: { backgroundColor: '#FF8A80' },
  plusBtn: { backgroundColor: '#69F0AE' },
  btnIcon: { fontSize: 34, fontWeight: '700', color: '#fff' },
  popBtn: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.85)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  popText: { fontSize: 16, fontWeight: '700', color: '#FF5252', letterSpacing: 1 },
});