import { Router } from 'express';
import * as controller from '../controllers/public-controller.js';
import { formLimiter } from '../middleware/rate-limit.js';
import { articleSlugValidators, contactValidators, donationValidators } from '../validation/forms.js';
import * as pengurusController from '../controllers/pengurus-controller.js';

const router = Router();

router.get('/', controller.home);
router.get('/profil', controller.profile);
router.get('/profil-dkm', (_req, res) => res.redirect(301, '/profil#pengurus'));
router.get('/jadwal-sholat', controller.prayerSchedule);
router.get('/jadwal-sholat-jumat', controller.jumatSchedule);
router.get('/zis', (_req, res) => res.redirect('/donasi'));
router.get('/berita', controller.news);
router.get('/berita/:slug', articleSlugValidators, controller.article);
router.get('/galeri', controller.gallery);
router.get('/kontak', controller.contact);
router.post('/kontak', formLimiter, contactValidators, controller.submitContact);
router.get('/donasi', controller.donation);
router.post('/donasi', formLimiter, donationValidators, controller.submitDonation);

export default router;
