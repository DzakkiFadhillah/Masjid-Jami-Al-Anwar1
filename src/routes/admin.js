import { Router } from 'express';
import * as controller from '../controllers/admin-controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rate-limit.js';
import { imageUpload } from '../middleware/upload.js';
import { csrfProtection } from '../middleware/csrf.js';
import {
  contentIdValidators, galleryValidators, loginValidators, postValidators,
} from '../validation/forms.js';
import * as pengurusController from '../controllers/admin-pengurus-controller.js';
import { pengurusValidators } from '../validation/forms.js';
import { pengurusPhotoUpload } from '../middleware/pengurus-upload.js';

const router = Router();

router.get('/login', controller.loginPage);
router.post('/login', loginLimiter, loginValidators, controller.login);
router.post('/logout', requireAdmin, controller.logout);
router.get('/', requireAdmin, controller.dashboard);
router.get('/berita', requireAdmin, controller.postsPage);
router.post('/berita', requireAdmin, imageUpload, csrfProtection, postValidators, controller.createPost);
router.post('/berita/:id', requireAdmin, imageUpload, csrfProtection, [...contentIdValidators, ...postValidators], controller.updatePost);
router.post('/berita/:id/hapus', requireAdmin, csrfProtection, contentIdValidators, controller.deletePost);
router.get('/galeri', requireAdmin, controller.galleryPage);
router.post('/galeri', requireAdmin, imageUpload, csrfProtection, galleryValidators, controller.createGalleryItem);
router.post('/galeri/:id', requireAdmin, imageUpload, csrfProtection, [...contentIdValidators, ...galleryValidators], controller.updateGalleryItem);
router.post('/galeri/:id/hapus', requireAdmin, csrfProtection, contentIdValidators, controller.deleteGalleryItem);
router.get('/pengurus', requireAdmin, pengurusController.page);
router.post('/pengurus', requireAdmin, pengurusPhotoUpload, csrfProtection, pengurusValidators, pengurusController.create);
router.post('/pengurus/:id', requireAdmin, pengurusPhotoUpload, csrfProtection, pengurusValidators, pengurusController.update);
router.post('/pengurus/:id/hapus', requireAdmin, csrfProtection, pengurusController.remove);
router.post('/pengurus/:id/tampil', requireAdmin, csrfProtection, pengurusController.visibility);
router.post('/pengurus/:id/urutan', requireAdmin, csrfProtection, pengurusController.order);

export default router;
