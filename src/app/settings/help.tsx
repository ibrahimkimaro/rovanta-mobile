import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQS: readonly FaqItem[] = [
  {
    id: 'verify',
    question: 'How does MyRydeLink verify drivers & owners?',
    answer:
      'Every vehicle owner and professional driver submits government NIDA ID and driving licence documents which are encrypted and manually reviewed by authorised MyRydeLink staff.',
  },
  {
    id: 'protection',
    question: 'What if an owner cancels my confirmed booking?',
    answer:
      'Under our First-Booking Protection policy, MyRydeLink helps arrange a comparable replacement vehicle or processes a full refund of your payment.',
  },
  {
    id: 'switch',
    question: 'Can I use one account as Renter, Owner, and Driver?',
    answer:
      'Yes! Use the Switch Workspace card on your Profile tab to activate and switch between Renter, Vehicle Owner, and Pro Driver anytime.',
  },
  {
    id: 'payment',
    question: 'Are prices shown clearly in TZS?',
    answer:
      'Yes. All daily rates, deposits, and service fees are displayed transparently upfront in Tanzanian Shillings (TZS) before you confirm.',
  },
];

export default function HelpCenterScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const [openId, setOpenId] = useState<string | null>('verify');

  const openWhatsApp = (): void => {
    void Linking.openURL('https://wa.me/255628726374?text=Hello%20ROVANTA%20Support');
  };

  const openEmail = (): void => {
    void Linking.openURL('mailto:support@myrydelink.com?subject=MyRydeLink%20Mobile%20Support');
  };

  return (
    <SettingsPageShell
      title="Help Center"
      subtitle="24/7 Tanzania support & quick answers"
    >
      <View style={styles.contactRow}>
        <Pressable
          onPress={openWhatsApp}
          style={[
            styles.contactCard,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.successMuted }]}>
            <Ionicons name="logo-whatsapp" size={22} color={colors.success} />
          </View>
          <Text style={[styles.contactTitle, { color: colors.textPrimary }]}>WhatsApp</Text>
          <Text style={[styles.contactSub, { color: colors.textSecondary }]}>+255 628 726 374</Text>
        </Pressable>

        <Pressable
          onPress={openEmail}
          style={[
            styles.contactCard,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.accentMuted }]}>
            <Ionicons name="mail-outline" size={22} color={colors.accent} />
          </View>
          <Text style={[styles.contactTitle, { color: colors.textPrimary }]}>Email Support</Text>
          <Text style={[styles.contactSub, { color: colors.textSecondary }]}>
            support@myrydelink.com
          </Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.faqCard,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Frequently Asked Questions
        </Text>
        {FAQS.map((item, idx) => {
          const expanded = openId === item.id;
          return (
            <React.Fragment key={item.id}>
              <Pressable
                onPress={() => setOpenId(expanded ? null : item.id)}
                style={styles.faqRow}
              >
                <View style={styles.faqHeader}>
                  <Text style={[styles.faqQ, { color: colors.textPrimary }]}>{item.question}</Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textMuted}
                  />
                </View>
                {expanded ? (
                  <Text style={[styles.faqA, { color: colors.textSecondary }]}>{item.answer}</Text>
                ) : null}
              </Pressable>
              {idx < FAQS.length - 1 ? (
                <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
              ) : null}
            </React.Fragment>
          );
        })}
      </View>
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  contactRow: { flexDirection: 'row', gap: 10 },
  contactCard: {
    flex: 1,
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.md,
    alignItems: 'center',
    gap: 6,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  contactTitle: { ...RovantaTypography.label, fontSize: 14 },
  contactSub: { fontSize: 11, fontWeight: '500', textAlign: 'center' },
  faqCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.md,
    gap: 6,
  },
  sectionTitle: { ...RovantaTypography.label, fontSize: 14, marginBottom: 4 },
  faqRow: { paddingVertical: 8, gap: 6 },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  faqQ: { ...RovantaTypography.label, fontSize: 13.5, flex: 1 },
  faqA: { ...RovantaTypography.caption, lineHeight: 19 },
  divider: { height: 1 },
});
