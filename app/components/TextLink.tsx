'use client';
import Link, { type LinkProps } from '@mui/material/Link';
import NextLink from 'next/link';

export default function TextLink(props: LinkProps<typeof NextLink>) {
  return <Link component={NextLink} {...props} />;
}
